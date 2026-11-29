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

var ICON = '<svg width="36" height="36" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">' +
    '<circle cx="9" cy="8" r="3.6" stroke="currentColor" stroke-width="2"/>' +
    '<path d="M2.5 20c0-3.6 2.9-6.2 6.5-6.2s6.5 2.6 6.5 6.2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' +
    '<path d="M17.5 4.5l1.1 2.2 2.4.35-1.75 1.7.42 2.4-2.17-1.14-2.17 1.14.42-2.4-1.75-1.7 2.4-.35z" fill="currentColor"/>' +
    '</svg>'

export var MENU_ICON = ICON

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

    addMenu()
}

function start() {
    window.actors_plugin_ready = true
    if (window.appready) init()
    else Lampa.Listener.follow('app', function (e) { if (e.type === 'ready') init() })
}

if (!window.actors_plugin_ready) start()
