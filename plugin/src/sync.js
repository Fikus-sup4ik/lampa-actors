// Синхронізація підписок із сервером (last-write-wins за полем updated).
// Без прив'язки до Telegram нічого не робить — плагін працює локально.
import * as store from './store'
import * as server from './api/server'

var timer = null
var applying = false
var busy = false
var again = false

export function now(done) {
    if (!server.linked()) {
        if (done) done(false)
        return
    }
    if (busy) {
        again = true
        if (done) done(false)
        return
    }
    busy = true
    server.request('PUT', '/subscriptions', { items: store.raw() }, function (json) {
        applying = true
        try {
            if (json && json.items) store.merge(json.items)
        } finally {
            applying = false
        }
        Lampa.Storage.set('actors_last_sync', new Date().getTime())
        finish(true, done)
    }, function () {
        finish(false, done)
    })
}

function finish(ok, done) {
    busy = false
    if (done) done(ok)
    if (again) {
        again = false
        schedule(1000)
    }
}

export function schedule(delay) {
    clearTimeout(timer)
    timer = setTimeout(function () { now() }, delay || 2000)
}

export function init() {
    store.bus.follow('change', function () {
        if (!applying) schedule(2000)
    })
    // періодично підтягуємо зміни з бота (/unsubscribe) та інших пристроїв
    setInterval(function () { now() }, 1000 * 60 * 20)
    setTimeout(function () { now() }, 5000)
}
