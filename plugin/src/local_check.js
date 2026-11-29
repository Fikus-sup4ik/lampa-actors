// Локальний підрахунок «нових робіт» без сервера.
// Перший знімок після підписки нічого не рахує (так само, як сервер нічого не надсилає).

import * as store from './store'
import * as tmdb from './api/tmdb'
import { creditKey, now } from './utils'

var INTERVAL = 1000 * 60 * 60 * 12
var KEY_LAST = 'actors_local_check'
var running = false

// Чиста функція: { base: [...keys], fresh: [...keys] } + нові ключі → оновлений знімок
export function applySnapshot(prev, keys) {
    if (!prev || !prev.base) return { base: keys.slice(), fresh: [] }
    var known = {}, i
    for (i = 0; i < prev.base.length; i++) known[prev.base[i]] = true
    for (i = 0; i < (prev.fresh || []).length; i++) known[prev.fresh[i]] = true
    var fresh = (prev.fresh || []).slice()
    for (i = 0; i < keys.length; i++) if (!known[keys[i]]) fresh.push(keys[i])
    return { base: prev.base, fresh: fresh }
}

function checkOne(sub, done) {
    tmdb.credits(sub.id, function (cast) {
        var keys = cast.map(creditKey)
        var snaps = store.snapshots()
        var next = applySnapshot(snaps[sub.id] && snaps[sub.id].keys, keys)
        store.saveSnapshot(sub.id, next)
        store.setNewCount(sub.id, next.fresh.length)
        done()
    }, done)
}

// Скинути лічильник нових робіт (коли користувач відкрив сторінку актора)
export function markSeen(id) {
    var snaps = store.snapshots()
    var s = snaps[id] && snaps[id].keys
    if (!s || !s.fresh || !s.fresh.length) return
    store.saveSnapshot(id, { base: s.base.concat(s.fresh), fresh: [] })
    store.setNewCount(id, 0)
    store.bus.send('change', {})
}

export function run(force) {
    if (running) return
    var last = Lampa.Storage.get(KEY_LAST, 0)
    if (!force && now() - last < INTERVAL) return
    running = true
    var queue = store.list().slice()
    var next = function () {
        var sub = queue.shift()
        if (!sub) {
            running = false
            Lampa.Storage.set(KEY_LAST, now())
            store.bus.send('change', {})
            return
        }
        // невелика пауза між запитами, щоб не навантажувати TMDB з ТВ
        setTimeout(function () { checkOne(sub, next) }, 400)
    }
    next()
}

export function init() {
    // новий підписник: одразу знімаємо базовий знімок
    store.bus.follow('subscribe', function (e) {
        var sub = store.get(e.id)
        store.saveSnapshot(e.id, null)
        if (sub) checkOne(sub, function () {})
    })
    Lampa.Listener.follow('activity', function (e) {
        if (e.type === 'start' && (e.component === 'actor' || e.component === 'actors_native_actor') && e.object && e.object.id) markSeen(e.object.id)
    })
    setTimeout(function () { run(false) }, 15000)
}
