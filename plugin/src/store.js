// Локальне сховище підписок (Lampa.Storage). Працює без сервера.
// Запис підписки:
// { id, name, profile_path, known_for_department, added, updated, deleted, favorite, rating, new_count }
// deleted=true — «надгробок» для синхронізації (last-write-wins за updated).

import { now, uuid } from './utils'

var KEY_SUBS = 'actors_subs'
var KEY_DEVICE = 'actors_device_id'
var KEY_SNAP = 'actors_snapshots'

export var bus = Lampa.Subscribe()

function read() {
    var list = Lampa.Storage.get(KEY_SUBS, '[]')
    return Object.prototype.toString.call(list) === '[object Array]' ? list : []
}

function write(list, silent) {
    Lampa.Storage.set(KEY_SUBS, list)
    if (!silent) bus.send('change', { list: list })
}

function indexOf(list, id) {
    for (var i = 0; i < list.length; i++) if (list[i].id == id) return i
    return -1
}

export function deviceId() {
    var id = Lampa.Storage.get(KEY_DEVICE, '')
    if (!id) {
        id = uuid()
        Lampa.Storage.set(KEY_DEVICE, id)
    }
    return id
}

// Усі записи, включно з видаленими (для синхронізації)
export function raw() {
    return read()
}

// Активні підписки
export function list() {
    return read().filter(function (s) { return !s.deleted })
}

export function get(id) {
    var l = read(), i = indexOf(l, id)
    return i >= 0 && !l[i].deleted ? l[i] : null
}

export function isSubscribed(id) {
    return !!get(id)
}

function personFields(p) {
    return {
        id: parseInt(p.id, 10),
        name: p.name || p.original_name || '',
        profile_path: p.profile_path || '',
        known_for_department: p.known_for_department || 'Acting'
    }
}

export function subscribe(person) {
    var l = read(), i = indexOf(l, person.id), t = now()
    var base = personFields(person)
    if (i >= 0) {
        var s = l[i]
        s.name = base.name || s.name
        s.profile_path = base.profile_path || s.profile_path
        if (s.deleted) {
            s.deleted = false
            s.added = t
            s.new_count = 0
        }
        s.updated = t
    } else {
        base.added = t
        base.updated = t
        base.deleted = false
        base.favorite = false
        base.rating = 0
        base.new_count = 0
        l.push(base)
    }
    write(l)
    bus.send('subscribe', { id: base.id })
}

export function unsubscribe(id) {
    var l = read(), i = indexOf(l, id)
    if (i < 0) return
    l[i].deleted = true
    l[i].favorite = false
    l[i].updated = now()
    write(l)
    bus.send('unsubscribe', { id: parseInt(id, 10) })
}

export function toggle(person) {
    if (isSubscribed(person.id)) {
        unsubscribe(person.id)
        return false
    }
    subscribe(person)
    return true
}

// Улюблений актор — лише один. Якщо ще не підписані — підписуємо.
export function setFavorite(person, value) {
    if (value && !isSubscribed(person.id)) subscribe(person)
    var l = read(), t = now()
    for (var i = 0; i < l.length; i++) {
        var on = value && l[i].id == person.id
        if (l[i].favorite !== on) {
            l[i].favorite = on
            l[i].updated = t
        }
    }
    write(l)
}

export function getFavorite() {
    var l = list()
    for (var i = 0; i < l.length; i++) if (l[i].favorite) return l[i]
    return null
}

export function setRating(person, rating) {
    if (!isSubscribed(person.id)) subscribe(person)
    var l = read(), i = indexOf(l, person.id)
    l[i].rating = Math.max(0, Math.min(10, parseInt(rating, 10) || 0))
    l[i].updated = now()
    write(l)
}

export function setNewCount(id, count) {
    var l = read(), i = indexOf(l, id)
    if (i < 0 || l[i].new_count === count) return
    l[i].new_count = count
    write(l, true)
}

// Злиття з сервером / імпорт: last-write-wins по updated
export function merge(remote) {
    var l = read(), changed = false
    for (var r = 0; r < remote.length; r++) {
        var item = remote[r]
        if (!item || !item.id) continue
        var i = indexOf(l, item.id)
        if (i < 0) {
            l.push({
                id: parseInt(item.id, 10),
                name: item.name || '',
                profile_path: item.profile_path || '',
                known_for_department: item.known_for_department || 'Acting',
                added: item.added || now(),
                updated: item.updated || now(),
                deleted: !!item.deleted,
                favorite: !!item.favorite,
                rating: item.rating || 0,
                new_count: 0
            })
            changed = true
        } else if ((item.updated || 0) > (l[i].updated || 0)) {
            var keep = l[i].new_count || 0
            l[i].name = item.name || l[i].name
            l[i].profile_path = item.profile_path || l[i].profile_path
            l[i].added = item.added || l[i].added
            l[i].updated = item.updated
            l[i].deleted = !!item.deleted
            l[i].favorite = !!item.favorite
            l[i].rating = item.rating || 0
            l[i].new_count = keep
            changed = true
        }
    }
    // гарантуємо одного улюбленого: лишаємо найсвіжішого
    var favs = l.filter(function (s) { return s.favorite && !s.deleted })
    if (favs.length > 1) {
        favs.sort(function (a, b) { return b.updated - a.updated })
        for (var f = 1; f < favs.length; f++) favs[f].favorite = false
    }
    if (changed) write(l)
    return changed
}

// Сортування для розділу «Мої актори». Улюблений завжди перший.
export function sorted(mode) {
    var l = list().slice()
    l.sort(function (a, b) {
        if (a.favorite !== b.favorite) return a.favorite ? -1 : 1
        if (mode === 'name') return (a.name || '').localeCompare(b.name || '')
        if (mode === 'new') return (b.new_count || 0) - (a.new_count || 0) || (b.added - a.added)
        if (mode === 'rating') return (b.rating || 0) - (a.rating || 0) || (a.name || '').localeCompare(b.name || '')
        return b.added - a.added
    })
    return l
}

// Знімки фільмографій для локального підрахунку «нових робіт»
export function snapshots() {
    var s = Lampa.Storage.get(KEY_SNAP, '{}')
    return s && typeof s === 'object' ? s : {}
}

export function saveSnapshot(id, keys) {
    var s = snapshots()
    s[id] = { keys: keys, time: now() }
    Lampa.Storage.set(KEY_SNAP, s)
}
