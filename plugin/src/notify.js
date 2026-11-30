// Розсилка подій про акторів: дзвіночок Lampa (завжди) + Telegram напряму з ТВ (якщо підключено
// і немає сервера; у серверному режимі сповіщення надсилає сервер). Дублі відсікаються за id.

import * as store from './store'
import * as tg from './tg_direct'
import * as server from './api/server'
import { t } from './lang'

var KEY_SENT = 'actors_notified'
var MAX_SENT = 400

function dateOf(c) {
    return c.release_date || c.first_air_date || ''
}

function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

function key(c) {
    return (c.media_type === 'tv' ? 'tv' : 'movie') + ':' + c.id
}

function fmtDate(d) {
    if (!d) return t('actors_date_tba')
    return d.slice(8, 10) + '.' + d.slice(5, 7) + '.' + d.slice(0, 4)
}

function already(id) {
    var sent = Lampa.Storage.get(KEY_SENT, '{}') || {}
    return !!sent[id]
}

function remember(id) {
    var sent = Lampa.Storage.get(KEY_SENT, '{}') || {}
    sent[id] = new Date().getTime()
    var keys = Object.keys(sent)
    if (keys.length > MAX_SENT) {
        keys.sort(function (a, b) { return sent[a] - sent[b] })
        for (var i = 0; i < keys.length - MAX_SENT; i++) delete sent[keys[i]]
    }
    Lampa.Storage.set(KEY_SENT, sent)
}

// ---------- тексти ----------

export function kindLabel(kind) {
    return t('actors_kind_' + kind)
}

export function telegramText(ev) {
    var c = ev.credit
    var title = c.title || c.name || ''
    var year = dateOf(c) ? ' (' + dateOf(c).slice(0, 4) + ')' : ''
    var lines = [
        kindLabel(ev.kind) + ' · <b>' + esc(ev.person.name) + '</b>',
        '',
        '<b>' + esc(title) + '</b>' + year
    ]
    var meta = [t(c.media_type === 'tv' ? 'actors_filter_tv' : 'actors_filter_movie')]
    if (c.vote_average) meta.push('⭐ ' + (Math.round(c.vote_average * 10) / 10).toFixed(1))
    lines.push(meta.join(' · '))
    if (c.character) lines.push(t('actors_role') + ': ' + esc(c.character))
    if (ev.kind !== 'new_work') lines.push(t('actors_release_date') + ': ' + fmtDate(dateOf(c)))
    lines.push('<a href="https://www.themoviedb.org/' + (c.media_type === 'tv' ? 'tv' : 'movie') + '/' + c.id + '">TMDB</a>')
    return lines.join('\n')
}

function birthdayText(ev) {
    var age = ev.details && ev.details.birthday ? parseInt(ev.year, 10) - parseInt(ev.details.birthday.slice(0, 4), 10) : 0
    return t('actors_kind_birthday') + '\n\n' + t('actors_bday_text').replace('{name}', '<b>' + esc(ev.person.name) + '</b>').replace('{age}', age || '')
}

// ---------- дзвіночок Lampa ----------

function pushNotice(id, ev) {
    if (!Lampa.Notice || !Lampa.Notice.pushNotice) return
    var notice = { id: id, from: 'actors', time: new Date().getTime() }
    if (ev.kind === 'birthday') {
        notice.title = t('actors_kind_birthday') + ': ' + ev.person.name
        notice.text = t('actors_bday_text').replace('{name}', ev.person.name).replace('{age}', '').replace(/\s+!/, '!')
        notice.icon = ev.person.profile_path || ''
    } else {
        var c = ev.credit
        notice.title = kindLabel(ev.kind) + ': ' + (c.title || c.name || '')
        notice.text = ev.person.name + (c.character ? ' — ' + c.character : '') + (ev.kind !== 'new_work' ? ' · ' + fmtDate(dateOf(c)) : '')
        notice.poster = c.poster_path || ''
        notice.method = c.media_type === 'tv' ? 'tv' : 'movie'
        notice.card = {
            id: c.id, source: 'tmdb', poster_path: c.poster_path, backdrop_path: c.backdrop_path,
            title: c.title, original_title: c.original_title, name: c.name, original_name: c.original_name,
            release_date: c.release_date, first_air_date: c.first_air_date, vote_average: c.vote_average
        }
        notice.author = { name: ev.person.name, img: ev.person.profile_path || '', text: c.character || '' }
    }
    try { Lampa.Notice.pushNotice('lampa', notice) } catch (e) {}
}

// ---------- обробка ----------

var queue = []
var busy = false

function drain() {
    if (busy || !queue.length) return
    busy = true
    var ev = queue.shift()
    var id = 'actors:' + ev.person.id + ':' + (ev.kind === 'birthday' ? 'bday:' + ev.year : ev.kind + ':' + key(ev.credit))
    if (already(id)) {
        busy = false
        return drain()
    }
    remember(id)
    pushNotice(id, ev)
    var finish = function () {
        busy = false
        setTimeout(drain, 1200) // Telegram: не частіше ~1 повідомлення/с у чат
    }
    // Telegram з ТВ — лише якщо немає сервера (інакше дублювали б серверні сповіщення)
    // «Хто надсилає сповіщення»: GitHub Actions — тоді ТВ лише дзвіночок, щоб не було дублів
    if (tg.linked() && !server.linked() && Lampa.Storage.field('actors_notify_by') !== 'github') {
        if (ev.kind === 'birthday') tg.send(birthdayText(ev), finish)
        else if (ev.credit.poster_path) tg.sendPhoto(Lampa.Api.img(ev.credit.poster_path, 'w500'), telegramText(ev), finish)
        else tg.send(telegramText(ev), finish)
    } else finish()
}

export function init() {
    store.bus.follow('actor_event', function (ev) {
        queue.push(ev)
        drain()
    })
    // підтвердження підписок у Telegram (серверний режим робить це на сервері)
    store.bus.follow('subscribe', function (e) {
        if (!tg.linked() || server.linked()) return
        var s = store.get(e.id)
        if (s) tg.send(t('actors_bot_sub').replace('{name}', '<b>' + esc(s.name) + '</b>'))
    })
    store.bus.follow('unsubscribe', function (e) {
        if (!tg.linked() || server.linked()) return
        var s = null
        var raw = store.raw()
        for (var i = 0; i < raw.length; i++) if (raw[i].id == e.id) s = raw[i]
        if (s) tg.send(t('actors_bot_unsub').replace('{name}', '<b>' + esc(s.name) + '</b>'))
    })
}
