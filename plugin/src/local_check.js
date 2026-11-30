// Перевірка фільмографій на самому ТВ (без сервера): лічильник «нових робіт» і події для
// сповіщень (дзвіночок Lampa та Telegram напряму). Перший знімок після підписки — мовчки.

import * as store from './store'
import * as tmdb from './api/tmdb'
import { creditKey, now } from './utils'
import { isNoise } from './filmography'

var INTERVAL = 1000 * 60 * 60 * 4 // поки Lampa відкрита — раз на 4 години
var KEY_LAST = 'actors_local_check'
var MAX_AGE_DAYS = 365 // роботи, які TMDB додав заднім числом, — без сповіщення
var running = false

function dateOf(c) {
    return c.release_date || c.first_air_date || ''
}

function daysBetween(a, b) {
    return Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 86400000)
}

// Сумісність зі старими тестами/знімками: лише ключі
export function applySnapshot(prev, keys) {
    if (!prev || !prev.base) return { base: keys.slice(), fresh: [] }
    var known = {}, i
    for (i = 0; i < prev.base.length; i++) known[prev.base[i]] = true
    for (i = 0; i < (prev.fresh || []).length; i++) known[prev.fresh[i]] = true
    var fresh = (prev.fresh || []).slice()
    for (i = 0; i < keys.length; i++) if (!known[keys[i]]) fresh.push(keys[i])
    return { base: prev.base, fresh: fresh, upcoming: prev.upcoming || {} }
}

/**
 * Чиста функція: попередній знімок + фільмографія → новий знімок і події.
 * Знімок: { base: [ключі], fresh: [нові ключі], upcoming: { ключ: 'YYYY-MM-DD' | '' } }
 * Події: { kind: 'new_work' | 'announce' | 'release', credit }
 */
export function applyCheck(prev, cast, today, maxAgeDays) {
    var maxAge = maxAgeDays == null ? MAX_AGE_DAYS : maxAgeDays
    var clean = cast.filter(function (c) { return !isNoise(c) })
    var i, c, k, d

    if (!prev || !prev.base) {
        var up0 = {}
        for (i = 0; i < clean.length; i++) {
            d = dateOf(clean[i])
            if (!d || d > today) up0[creditKey(clean[i])] = d
        }
        return { snap: { base: cast.map(creditKey), fresh: [], upcoming: up0 }, events: [] }
    }

    var known = {}
    for (i = 0; i < prev.base.length; i++) known[prev.base[i]] = true
    for (i = 0; i < (prev.fresh || []).length; i++) known[prev.fresh[i]] = true
    var fresh = (prev.fresh || []).slice()
    var upcoming = {}
    for (k in (prev.upcoming || {})) upcoming[k] = prev.upcoming[k]
    var events = []

    for (i = 0; i < clean.length; i++) {
        c = clean[i]
        k = creditKey(c)
        d = dateOf(c)
        if (!known[k]) {
            known[k] = true
            fresh.push(k)
            if (d && d <= today) {
                if (daysBetween(d, today) <= maxAge) events.push({ kind: 'new_work', credit: c })
            } else {
                upcoming[k] = d
                events.push({ kind: 'announce', credit: c })
            }
        } else if (upcoming.hasOwnProperty(k)) {
            if (d && d <= today) {
                delete upcoming[k]
                events.push({ kind: 'release', credit: c })
            } else {
                upcoming[k] = d // дату могли перенести
            }
        }
    }
    return { snap: { base: prev.base, fresh: fresh, upcoming: upcoming }, events: events }
}

function today() {
    return new Date().toISOString().slice(0, 10)
}

function checkOne(sub, done) {
    tmdb.credits(sub.id, function (cast) {
        var snaps = store.snapshots()
        var res = applyCheck(snaps[sub.id] && snaps[sub.id].keys, cast, today())
        store.saveSnapshot(sub.id, res.snap)
        store.setNewCount(sub.id, res.snap.fresh.length)
        for (var i = 0; i < res.events.length; i++) {
            store.bus.send('actor_event', { kind: res.events[i].kind, person: sub, credit: res.events[i].credit })
        }
        checkBirthday(sub, done)
    }, done)
}

// День народження: подія раз на рік (дублі відсікає notify за id)
function checkBirthday(sub, done) {
    tmdb.person(sub.id, function (p) {
        var t = today()
        if (p && p.birthday && !p.deathday && p.birthday.slice(5) === t.slice(5)) {
            store.bus.send('actor_event', { kind: 'birthday', person: sub, details: p, year: t.slice(0, 4) })
        }
        done()
    }, done)
}

// Скинути лічильник нових робіт (коли користувач відкрив сторінку актора)
export function markSeen(id) {
    var snaps = store.snapshots()
    var s = snaps[id] && snaps[id].keys
    if (!s || !s.fresh || !s.fresh.length) return
    store.saveSnapshot(id, { base: s.base.concat(s.fresh), fresh: [], upcoming: s.upcoming || {} })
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
    // новий підписник: одразу знімаємо базовий знімок (мовчки)
    store.bus.follow('subscribe', function (e) {
        var sub = store.get(e.id)
        store.saveSnapshot(e.id, null)
        if (sub) {
            tmdb.credits(sub.id, function (cast) {
                var res = applyCheck(null, cast, today())
                store.saveSnapshot(sub.id, res.snap)
                store.setNewCount(sub.id, 0)
            }, function () {})
        }
    })
    Lampa.Listener.follow('activity', function (e) {
        if (e.type === 'start' && (e.component === 'actor' || e.component === 'actors_native_actor') && e.object && e.object.id) markSeen(e.object.id)
    })
    setTimeout(function () { run(false) }, 15000)
    // поки Lampa відкрита — періодично
    setInterval(function () { run(false) }, 1000 * 60 * 30)
}
