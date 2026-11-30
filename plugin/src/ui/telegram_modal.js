// «Підключити Telegram»: отримуємо одноразовий код, показуємо QR і deep-link,
// опитуємо /link/status, поки бот не прийме /start <code>.

import * as server from '../api/server'
import * as direct from '../tg_direct'
import * as sync from '../sync'
import { deviceId } from '../store'
import { t, tmdbLang } from '../lang'
import { escape } from '../utils'

var POLL_MS = 3000

export function open(onDone) {
    var back = Lampa.Controller.enabled().name

    // режим без сервера: бот працює прямо в Lampa (токен вписано в налаштуваннях)
    if (!server.configured() && direct.configured()) {
        var view = null
        direct.startLink(function (res) {
            res.direct = true
            res.expires_at = new Date().getTime() + 10 * 60 * 1000
            view = show(res, back, onDone)
        }, function (e) {
            Lampa.Noty.show(t('actors_bot_token_bad') + (e && e.description ? ' (' + e.description + ')' : ''))
        }, function () {
            if (view) view.linked()
        })
        return
    }

    if (!server.configured()) {
        Lampa.Noty.show(t('actors_tg_need_setup'))
        return
    }

    server.request('POST', '/link/code', { device_id: deviceId(), lang: tmdbLang() }, function (res) {
        show(res, back, onDone)
    }, function () {
        Lampa.Noty.show(t('actors_server_error'))
    })
}

function show(res, back, onDone) {
    var html = Lampa.Template.get('modal_qr', {
        title: t('actors_tg_connect'),
        text: t('actors_tg_text'),
        qr_text: t('actors_tg_scan')
    })
    var link = res.deep_link
    var closed = false
    var timer = null

    // покрокова інструкція замість короткого тексту
    var steps = t('actors_tg_steps').replace('{bot}', res.bot || 'bot').split('\n')
    var box = $('<div class="actors-tg-steps"></div>')
    steps.forEach(function (line) { box.append($('<div></div>').text(line)) })
    html.find('.account-modal-split__text').empty().append(box)

    html.find('.account-modal-split__info').append(
        '<div class="actors-tg-link">' + escape(link) + '</div>' +
        // запасний шлях: деякі клієнти Telegram не передають параметр /start — код можна надіслати боту текстом
        '<div class="actors-tg-code-hint">' + escape(t('actors_tg_code')) + '</div>' +
        '<div class="actors-tg-code">' + escape(res.code) + '</div>'
    )

    // Як у core/account/device.js opener(): на ТВ посилання не відкрити — лише QR
    var opener = null
    if (!Lampa.Platform.tv()) {
        if (Lampa.Platform.is('android')) {
            if (typeof AndroidJS !== 'undefined' && typeof AndroidJS.openBrowser === 'function') opener = function (l) { Lampa.Android.openBrowser(l) }
        } else if (typeof window.open === 'function') {
            opener = function (l) { window.open(l, '_blank') }
        }
    }
    if (opener) {
        var openBtn = $('<div class="simple-button simple-button--inline selector account-modal-split__open"></div>').text('Telegram @' + (res.bot || 'bot'))
        openBtn.on('hover:enter', function () { opener(link) })
        html.find('.account-modal-split__info').append(openBtn)
    }

    // QR показуємо завжди (на ТВ і на десктопі): його сканують телефоном
    if (Lampa.Platform.tv()) html.addClass('layer--' + (Lampa.Platform.mouse() ? 'wheight' : 'height'))

    Lampa.Utils.qrcode(link, html.find('.account-modal-split__qr-code'), function () {
        html.find('.account-modal-split__qr').addClass('hide')
    })

    function close() {
        if (closed) return
        closed = true
        clearTimeout(timer)
        if (res.direct) direct.cancelLink()
        Lampa.Modal.close()
        Lampa.Controller.toggle(back)
    }

    function poll() {
        if (closed) return
        if (new Date().getTime() > res.expires_at) {
            Lampa.Noty.show(t('actors_tg_expired'))
            return close()
        }
        // без сервера: підключення ловить сам tg_direct (getUpdates), тут лише стежимо за таймаутом
        if (res.direct) {
            timer = setTimeout(poll, POLL_MS)
            return
        }
        server.request('GET', '/link/status?code=' + encodeURIComponent(res.code) + '&secret=' + encodeURIComponent(res.poll_secret), null, function (st) {
            if (closed) return
            if (st && st.status === 'linked' && st.token) {
                server.setToken(st.token)
                close()
                Lampa.Noty.show(t('actors_tg_connected'))
                sync.now()
                if (onDone) onDone(true)
            } else if (st && st.status === 'expired') {
                Lampa.Noty.show(t('actors_tg_expired'))
                close()
            } else {
                timer = setTimeout(poll, POLL_MS)
            }
        }, function () {
            timer = setTimeout(poll, POLL_MS * 2)
        })
    }

    Lampa.Modal.open({
        title: '',
        html: html,
        size: Lampa.Platform.tv() ? 'full' : 'medium',
        scroll: { nopadding: true },
        onBack: close
    })

    timer = setTimeout(poll, POLL_MS)

    return {
        // викликає tg_direct, коли бот отримав правильний код
        linked: function () {
            if (closed) return
            closed = true
            clearTimeout(timer)
            Lampa.Modal.close()
            Lampa.Controller.toggle(back)
            Lampa.Noty.show(t('actors_tg_connected'))
            if (onDone) onDone(true)
        }
    }
}

/** Telegram підключено (через сервер або напряму) */
export function linked() {
    return server.linked() || (!server.configured() && direct.linked())
}

/** Можна підключати: є сервер або токен бота */
export function available() {
    return server.configured() || direct.configured()
}
