// Розділ налаштувань «Актори» (Lampa.SettingsApi)
import { t } from './lang'
import * as server from './api/server'
import * as sync from './sync'
import * as telegram from './ui/telegram_modal'
import * as direct from './tg_direct'
import { deviceId } from './store'

var COMPONENT = 'actors'
var extraParams = []

// Етап d додає експорт/імпорт тощо
export function addParams(fn) {
    extraParams.push(fn)
}

function backToSettings() {
    Lampa.Controller.toggle('settings_component')
}

function reopen() {
    // перебудувати сторінку налаштувань, щоб оновити статуси
    Lampa.Settings.create(COMPONENT)
}

export function init(icon) {
    Lampa.SettingsApi.addComponent({ component: COMPONENT, name: t('actors_settings'), icon: icon })

    Lampa.SettingsApi.addParam({
        component: COMPONENT,
        param: { name: 'actors_lang', type: 'select', values: { uk: 'Українська', en: 'English', ru: 'Русский', auto: t('actors_lang_auto') }, default: 'uk' },
        field: { name: t('actors_lang') },
        onChange: function () { reopen() }
    })

    Lampa.SettingsApi.addParam({
        component: COMPONENT,
        param: { name: 'actors_server', type: 'input', placeholder: 'https://actors.example.com', values: '', default: '' },
        field: { name: t('actors_server'), description: t('actors_server_descr') },
        onChange: function () {
            server.setToken('')
            reopen()
        }
    })

    // Токен бота: режим без сервера — Lampa сама працює як Telegram-бот
    Lampa.SettingsApi.addParam({
        component: COMPONENT,
        param: { name: 'actors_bot_token', type: 'input', placeholder: '123456789:AA...', values: '', default: '' },
        field: { name: t('actors_bot_token'), description: t('actors_bot_token_descr') },
        onChange: function () { reopen() }
    })

    Lampa.SettingsApi.addParam({
        component: COMPONENT,
        param: { name: 'actors_tg', type: 'button' },
        field: { name: t('actors_tg_connect'), description: t('actors_tg_connect_descr') },
        onRender: function (item) {
            if (telegram.linked()) {
                item.find('.settings-param__name').text(t('actors_tg_connected') + ' ✓')
                item.find('.settings-param__descr').text(t('actors_tg_disconnect'))
            }
        },
        onChange: function () {
            if (telegram.linked()) {
                Lampa.Select.show({
                    title: t('actors_tg_connected'),
                    items: [
                        { title: t('actors_tg_disconnect'), unlink: true },
                        { title: t('actors_tg_connect'), relink: true }
                    ],
                    onSelect: function (it) {
                        if (it.unlink) {
                            if (server.linked()) {
                                server.request('POST', '/link/unlink', {}, function () {}, function () {})
                                server.setToken('')
                            } else {
                                direct.send(t('actors_bot_stopped'))
                                direct.unlink()
                            }
                            reopen()
                        } else {
                            backToSettings()
                            telegram.open(reopen)
                        }
                    },
                    onBack: backToSettings
                })
            } else {
                telegram.open(reopen)
            }
        }
    })

    // Хто надсилає сповіщення в Telegram у режимі без сервера
    Lampa.SettingsApi.addParam({
        component: COMPONENT,
        param: { name: 'actors_notify_by', type: 'select', values: { tv: t('actors_notify_by_tv'), github: t('actors_notify_by_github') }, default: 'tv' },
        field: { name: t('actors_notify_by'), description: t('actors_notify_by_descr') }
    })

    // Chat ID — потрібен як секрет CHAT_ID у GitHub Actions
    Lampa.SettingsApi.addParam({
        component: COMPONENT,
        param: { name: 'actors_chat_id_info', type: 'button' },
        field: { name: t('actors_chat_id'), description: t('actors_chat_id_descr') },
        onRender: function (item) {
            var id = direct.chatId()
            item.find('.settings-param__descr').text(id ? 'CHAT_ID = ' + id : t('actors_chat_id_descr'))
        },
        onChange: function () {
            var id = direct.chatId()
            if (!id) return Lampa.Noty.show(t('actors_tg_need_setup'))
            Lampa.Utils.copyTextToClipboard(String(id), function () { Lampa.Noty.show('CHAT_ID = ' + id) }, function () { Lampa.Noty.show('CHAT_ID = ' + id) })
            direct.syncPinned()
        }
    })

    Lampa.SettingsApi.addParam({
        component: COMPONENT,
        param: { name: 'actors_sync', type: 'button' },
        field: { name: t('actors_sync_now') },
        onChange: function () {
            if (!server.linked()) return Lampa.Noty.show(t('actors_sync_no_server'))
            sync.now(function (ok) {
                Lampa.Noty.show(ok ? t('actors_synced') : t('actors_server_error'))
            })
        }
    })

    Lampa.SettingsApi.addParam({
        component: COMPONENT,
        param: { name: 'actors_birthday', type: 'trigger', default: true },
        field: { name: t('actors_birthday') },
        onChange: function () {
            if (server.linked()) server.request('PUT', '/settings', { birthdays: !!Lampa.Storage.field('actors_birthday') })
        }
    })

    Lampa.SettingsApi.addParam({
        component: COMPONENT,
        param: { name: 'actors_own_page', type: 'trigger', default: true },
        field: { name: t('actors_own_page'), description: t('actors_own_page_descr') }
    })

    Lampa.SettingsApi.addParam({
        component: COMPONENT,
        param: { name: 'actors_hide_cub', type: 'trigger', default: false },
        field: { name: t('actors_hide_cub'), description: t('actors_hide_cub_descr') }
    })

    for (var i = 0; i < extraParams.length; i++) extraParams[i](COMPONENT)

    Lampa.SettingsApi.addParam({
        component: COMPONENT,
        param: { name: 'actors_device_info', type: 'button' },
        field: { name: t('actors_device'), description: deviceId() },
        onChange: function () {
            Lampa.Utils.copyTextToClipboard(deviceId(), function () { Lampa.Noty.show(deviceId()) }, function () {})
        }
    })

    Lampa.Listener.follow('actors_unlinked', function () {
        Lampa.Noty.show(t('actors_server_error') + ' (401)')
    })
}
