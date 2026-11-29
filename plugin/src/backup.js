// Експорт/імпорт підписок у JSON.
import * as store from './store'
import * as server from './api/server'
import { t } from './lang'
import { now, isArray } from './utils'

export function exportJson() {
    return JSON.stringify({
        version: 1,
        exported_at: new Date().toISOString(),
        subscriptions: store.list().map(function (s) {
            return { id: s.id, name: s.name, profile_path: s.profile_path, favorite: !!s.favorite, rating: s.rating || 0, added: s.added }
        })
    })
}

// Приймає { subscriptions: [...] } або просто масив.
// Для вже наявних підписок оновлюються лише поля, присутні в JSON; ім'я не перезаписується.
// Записи отримують updated = зараз, тож при синхронізації вони «свіжіші» за серверні.
export function parse(text, existing) {
    var data = JSON.parse(text)
    var list = isArray(data) ? data : data && (data.subscriptions || data.items)
    if (!isArray(list)) throw new Error('bad format')
    var stamp = now()
    var get = existing || function () { return null }
    return list.filter(function (s) { return s && parseInt(s.id, 10) > 0 }).map(function (s) {
        var id = parseInt(s.id, 10)
        var cur = get(id) || {}
        return {
            id: id,
            name: cur.name || String(s.name || ''),
            profile_path: cur.profile_path || String(s.profile_path || ''),
            favorite: s.favorite !== undefined ? !!s.favorite : !!cur.favorite,
            rating: s.rating !== undefined ? Math.max(0, Math.min(10, parseInt(s.rating, 10) || 0)) : (cur.rating || 0),
            added: cur.added || s.added || stamp,
            updated: stamp,
            deleted: false
        }
    })
}

function doExport() {
    var json = exportJson()
    var count = store.list().length
    Lampa.Utils.copyTextToClipboard(json, function () {
        Lampa.Noty.show(t('actors_export_done') + ' (' + count + ')')
    }, function () {})
    // на ТВ буфер обміну часто недоступний — бот надішле файл
    if (server.linked()) {
        server.request('POST', '/backup', {}, function () {
            Lampa.Noty.show(t('actors_export_tg') + ' (' + count + ')')
        }, function () {})
    }
}

function doImport() {
    Lampa.Input.edit({ value: '', free: true, nosave: true, title: t('actors_import') }, function (value) {
        Lampa.Controller.toggle('settings_component')
        if (!value) return
        try {
            var items = parse(value, store.get)
            store.merge(items)
            Lampa.Noty.show(t('actors_import_done') + ' ' + items.length)
        } catch (e) {
            Lampa.Noty.show(t('actors_import_error'))
        }
    })
}

export function params(component) {
    Lampa.SettingsApi.addParam({
        component: component,
        param: { name: 'actors_export', type: 'button' },
        field: { name: t('actors_export') },
        onChange: doExport
    })
    Lampa.SettingsApi.addParam({
        component: component,
        param: { name: 'actors_import', type: 'button' },
        field: { name: t('actors_import') },
        onChange: doImport
    })
}
