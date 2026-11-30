// Telegram-бот без сервера: Lampa на ТВ сама звертається до Telegram Bot API
// (api.telegram.org дозволяє запити з браузера: Access-Control-Allow-Origin: *).
// Токен вводиться в налаштуваннях і зберігається лише на цьому пристрої.
// Бот «живий», поки Lampa відкрита: отримує команди (getUpdates) і надсилає сповіщення.

import * as store from './store'
import { t } from './lang'

var KEY_TOKEN = 'actors_bot_token'
var KEY_CHAT = 'actors_bot_chat'
var KEY_OFFSET = 'actors_bot_offset'
var KEY_USER = 'actors_bot_username'

var POLL_IDLE = 20000 // звичайне опитування команд
var POLL_FAST = 3000 // поки відкрите вікно підключення
var pollTimer = null
var polling = false
var pendingCode = null // код, що чекає на /start <code>
var onLinked = null
var conflictUntil = 0

export function token() {
    return String(Lampa.Storage.get(KEY_TOKEN, '') || '').trim()
}

export function configured() {
    return /^\d+:[A-Za-z0-9_-]{20,}$/.test(token())
}

export function chatId() {
    return Lampa.Storage.get(KEY_CHAT, '') || ''
}

export function linked() {
    return configured() && !!chatId()
}

export function botUsername() {
    return Lampa.Storage.get(KEY_USER, '') || ''
}

// Виклик Bot API: POST JSON (content-type дозволено CORS-правилами Telegram)
export function api(method, params, ok, err) {
    if (!configured()) {
        if (err) err({ description: 'no token' })
        return
    }
    var xhr = new XMLHttpRequest()
    xhr.open('POST', 'https://api.telegram.org/bot' + token() + '/' + method, true)
    xhr.setRequestHeader('Content-Type', 'application/json')
    xhr.timeout = 20000
    xhr.onload = function () {
        var json = null
        try { json = JSON.parse(xhr.responseText) } catch (e) {}
        if (json && json.ok) {
            if (ok) ok(json.result)
        } else if (err) err(json || { error_code: xhr.status, description: 'HTTP ' + xhr.status })
    }
    xhr.onerror = xhr.ontimeout = function () { if (err) err({ description: 'network' }) }
    xhr.send(JSON.stringify(params || {}))
}

export function send(text, done) {
    if (!linked()) return done && done(false)
    api('sendMessage', { chat_id: chatId(), text: text, parse_mode: 'HTML', link_preview_options: { is_disabled: true } },
        function () { if (done) done(true) }, function () { if (done) done(false) })
}

export function sendPhoto(photo, caption, done) {
    if (!linked()) return done && done(false)
    api('sendPhoto', { chat_id: chatId(), photo: photo, caption: caption, parse_mode: 'HTML' },
        function () { if (done) done(true) },
        function () { send(caption, done) }) // постер не завантажився — шлемо текстом
}

function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

function randomCode() {
    var a = '23456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz', s = ''
    for (var i = 0; i < 10; i++) s += a.charAt(Math.floor(Math.random() * a.length))
    return s
}

// ---------- команди ----------

function listText() {
    var subs = store.sorted('name')
    if (!subs.length) return t('actors_bot_list_empty')
    var lines = subs.map(function (s, i) {
        return (i + 1) + '. ' + (s.favorite ? '⭐ ' : '') + '<a href="https://www.themoviedb.org/person/' + s.id + '">' + esc(s.name) + '</a>' + (s.rating ? ' — ' + s.rating + '/10' : '')
    })
    return t('actors_bot_list_title').replace('{n}', subs.length) + '\n\n' + lines.join('\n')
}

function reply(chat, text) {
    api('sendMessage', { chat_id: chat, text: text, parse_mode: 'HTML', link_preview_options: { is_disabled: true } })
}

function handle(update) {
    var msg = update.message
    if (!msg || !msg.chat || msg.chat.type !== 'private' || !msg.text) return
    var text = msg.text.trim()
    var parts = text.split(/\s+/)
    var cmd = parts[0].toLowerCase().replace(/@.*$/, '')
    var arg = parts[1] || ''
    var chat = msg.chat.id

    // підключення: /start <код> або просто код
    var code = cmd === '/start' || cmd === '/link' ? arg : (text.indexOf('/') === 0 ? '' : text)
    if (pendingCode && code && code === pendingCode) {
        Lampa.Storage.set(KEY_CHAT, chat)
        pendingCode = null
        reply(chat, t('actors_bot_linked'))
        syncPinned()
        if (onLinked) onLinked()
        onLinked = null
        return
    }

    // решта команд — лише від підключеного чату
    if (String(chat) !== String(chatId())) {
        if (cmd === '/start') reply(chat, t('actors_bot_hello'))
        return
    }
    if (cmd === '/start' || cmd === '/help') reply(chat, t('actors_bot_help'))
    else if (cmd === '/list') reply(chat, listText())
    else if (cmd === '/stop') {
        reply(chat, t('actors_bot_stopped'))
        Lampa.Storage.set(KEY_CHAT, '')
    }
}

function poll() {
    clearTimeout(pollTimer)
    if (!configured() || polling) return schedule()
    if (new Date().getTime() < conflictUntil) return schedule()
    polling = true
    api('getUpdates', { offset: Lampa.Storage.get(KEY_OFFSET, 0) || 0, timeout: 0, allowed_updates: ['message'] }, function (updates) {
        polling = false
        for (var i = 0; i < updates.length; i++) {
            Lampa.Storage.set(KEY_OFFSET, updates[i].update_id + 1)
            try { handle(updates[i]) } catch (e) {}
        }
        schedule()
    }, function (e) {
        polling = false
        // 409: бот уже опитується деінде (сервер) — не заважаємо, пробуємо пізніше
        if (e && e.error_code === 409) conflictUntil = new Date().getTime() + 5 * 60 * 1000
        schedule()
    })
}

function schedule() {
    clearTimeout(pollTimer)
    if (!configured()) return
    pollTimer = setTimeout(poll, pendingCode ? POLL_FAST : POLL_IDLE)
}

// ---------- підключення ----------

/** Починає підключення: повертає { code, deep_link, bot } або помилку через err */
export function startLink(ok, err, linkedCb) {
    api('getMe', {}, function (me) {
        Lampa.Storage.set(KEY_USER, me.username || '')
        pendingCode = randomCode()
        onLinked = linkedCb
        poll()
        ok({ code: pendingCode, bot: me.username, deep_link: 'https://t.me/' + me.username + '?start=' + pendingCode })
    }, err)
}

export function cancelLink() {
    pendingCode = null
    onLinked = null
    schedule()
}

export function unlink() {
    Lampa.Storage.set(KEY_CHAT, '')
    Lampa.Storage.set(KEY_PIN, '')
}

// ---------- закріплений список «📌 Мої актори» (його читає GitHub Actions) ----------

var KEY_PIN = 'actors_bot_pin'
var PIN_MARKER = '#lampa_actors'
var pinTimer = null

// Текст + text_link-посилання на TMDB (ідентифікатори акторів беруться з них)
export function buildPinned(subs) {
    var text = '📌 ' + t('actors_pin_title') + ' (' + subs.length + ') ' + PIN_MARKER + '\n'
    var entities = []
    for (var i = 0; i < subs.length; i++) {
        var name = String(subs[i].name || ('#' + subs[i].id))
        text += '• '
        entities.push({ type: 'text_link', offset: text.length, length: name.length, url: 'https://www.themoviedb.org/person/' + subs[i].id })
        text += name + (subs[i].favorite ? ' ⭐' : '') + '\n'
    }
    text += '\n' + t('actors_pin_footer')
    return { text: text, entities: entities }
}

function pinNew(msg) {
    api('sendMessage', { chat_id: chatId(), text: msg.text, entities: msg.entities, disable_notification: true, link_preview_options: { is_disabled: true } }, function (m) {
        if (!m || !m.message_id) return
        Lampa.Storage.set(KEY_PIN, m.message_id)
        api('pinChatMessage', { chat_id: chatId(), message_id: m.message_id, disable_notification: true })
    })
}

export function syncPinned() {
    if (!linked()) return
    var msg = buildPinned(store.sorted('name'))
    var id = Lampa.Storage.get(KEY_PIN, '')
    if (!id) return pinNew(msg)
    api('editMessageText', { chat_id: chatId(), message_id: id, text: msg.text, entities: msg.entities, link_preview_options: { is_disabled: true } }, function () {}, function (e) {
        var d = (e && e.description) || ''
        if (d.indexOf('not modified') >= 0) return
        // повідомлення видалили — створюємо нове й закріплюємо
        pinNew(msg)
    })
}

function schedulePinned() {
    clearTimeout(pinTimer)
    pinTimer = setTimeout(syncPinned, 5000)
}

export function init() {
    if (configured()) setTimeout(poll, 5000)
    // список у Telegram завжди актуальний: при старті та після кожної зміни підписок
    if (linked()) setTimeout(syncPinned, 8000)
    store.bus.follow('change', function () { if (linked()) schedulePinned() })
    Lampa.Storage.listener.follow('change', function (e) {
        if (e.name === KEY_TOKEN) {
            Lampa.Storage.set(KEY_CHAT, '')
            Lampa.Storage.set(KEY_OFFSET, 0)
            schedule()
        }
    })
}
