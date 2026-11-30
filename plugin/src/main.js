// Точка входу плагіна «Актори» для Lampa.

import css from './css/style.css'
import { register as registerLang, t } from './lang'
import * as store from './store'
import * as personPage from './hooks/person_page'
import * as fullCast from './hooks/full_cast'
import * as localCheck from './local_check'
import * as settings from './settings'
import * as sync from './sync'
import { MyActors } from './screens/my_actors'
import * as extras from './extras'
import * as server from './api/server'
import * as tgDirect from './tg_direct'
import * as notify from './notify'
import * as telegram from './ui/telegram_modal'

var ICON = '<svg width="36" height="36" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">' +
    '<circle cx="9" cy="8" r="3.6" stroke="currentColor" stroke-width="2"/>' +
    '<path d="M2.5 20c0-3.6 2.9-6.2 6.5-6.2s6.5 2.6 6.5 6.2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' +
    '<path d="M17.5 4.5l1.1 2.2 2.4.35-1.75 1.7.42 2.4-2.17-1.14-2.17 1.14.42-2.4-1.75-1.7 2.4-.35z" fill="currentColor"/>' +
    '</svg>'

// Звідки завантажено плагін (напр. https://actors.example.com/actors.js). Якщо це наш сервер,
// адреса сервера в налаштуваннях заповниться сама. Визначаємо під час виконання скрипта.
var SCRIPT_ORIGIN = (function () {
    try {
        var s = document.currentScript && document.currentScript.src
        var m = s && s.match(/^(https?:\/\/[^/]+)(\/.*)?\/actors\.js(\?.*)?$/i)
        return m ? m[1] + (m[2] || '') : ''
    } catch (e) {
        return ''
    }
})()

function detectServer() {
    if (!SCRIPT_ORIGIN || server.base()) return
    var net = new Lampa.Reguest()
    net.timeout(8000)
    // це справді наш сервер, а не, наприклад, GitHub Pages?
    net.silent(SCRIPT_ORIGIN + '/health', function (json) {
        if (json && json.ok && !server.base()) Lampa.Storage.set('actors_server', SCRIPT_ORIGIN)
    }, function () {})
}

// Підказка після підписки, якщо Telegram не підключено (не частіше разу на добу)
function tgHint() {
    store.bus.follow('subscribe', function () {
        if (telegram.linked()) return
        var last = Lampa.Storage.get('actors_tg_hint_at', 0)
        var now = new Date().getTime()
        if (now - last < 24 * 3600 * 1000) return
        Lampa.Storage.set('actors_tg_hint_at', now)
        setTimeout(function () { Lampa.Noty.show(t('actors_tg_hint')) }, 1500)
    })
}

function addMenu() {
    var item = $('<li class="menu__item selector" data-action="actors_my">' +
        '<div class="menu__ico">' + ICON + '</div>' +
        '<div class="menu__text">' + t('actors_title') + '</div>' +
        '</li>')
    item.on('hover:enter', function () {
        Lampa.Activity.push({ url: '', title: t('actors_title'), component: 'actors_my', page: 1 })
    })
    $('.menu .menu__list').eq(0).append(item)
}

function init() {
    registerLang()
    $('body').append('<style id="actors-plugin-css">' + css + '</style>')

    store.deviceId()

    Lampa.Component.add('actors_my', MyActors)

    personPage.init()
    fullCast.init()
    localCheck.init()
    extras.init()
    settings.init(ICON)
    sync.init()
    detectServer()
    tgHint()
    tgDirect.init()
    notify.init()

    addMenu()
}

function start() {
    window.actors_plugin_ready = true
    if (window.appready) init()
    else Lampa.Listener.follow('app', function (e) { if (e.type === 'ready') init() })
}

if (!window.actors_plugin_ready) start()
