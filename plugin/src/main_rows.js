// Рядки на головній (Lampa.ContentRows): «Нове від моїх акторів» та блок улюбленого актора.
import * as store from './store'
import * as server from './api/server'
import * as tmdb from './api/tmdb'
import { t } from './lang'
import { creditKey } from './utils'
import { isNoise } from './filmography'

var LOCAL_LIMIT_SUBS = 15
var RECENT_DAYS = 120

function dateOf(c) {
    return c.release_date || c.first_air_date || ''
}

function shiftDate(days) {
    return new Date(new Date().getTime() + days * 86400000).toISOString().slice(0, 10)
}

function toCard(c) {
    var card = {
        id: c.id,
        poster_path: c.poster_path,
        backdrop_path: c.backdrop_path,
        vote_average: c.vote_average || 0,
        source: 'tmdb'
    }
    if (c.media_type === 'tv') {
        card.name = c.name || c.title
        card.original_name = c.original_name || c.original_title || card.name
        card.first_air_date = c.first_air_date || c.release_date
    } else {
        card.title = c.title || c.name
        card.original_title = c.original_title || card.title
        card.release_date = c.release_date
    }
    return card
}

// Локальна стрічка без сервера: нові з моменту підписки + свіжі релізи + анонси
function localFeed(done) {
    var subs = store.list().slice().sort(function (a, b) { return (b.new_count || 0) - (a.new_count || 0) || b.added - a.added })
    subs = subs.slice(0, LOCAL_LIMIT_SUBS)
    if (!subs.length) return done([])
    var snaps = store.snapshots()
    var from = shiftDate(-RECENT_DAYS), to = shiftDate(365)
    var seen = {}, out = [], left = subs.length

    subs.forEach(function (s) {
        tmdb.credits(s.id, function (cast) {
            var fresh = {}
            var snap = snaps[s.id] && snaps[s.id].keys
            if (snap && snap.fresh) for (var i = 0; i < snap.fresh.length; i++) fresh[snap.fresh[i]] = true
            cast.forEach(function (c) {
                var k = creditKey(c)
                var d = dateOf(c)
                if (seen[k] || !c.poster_path || isNoise(c)) return
                if (fresh[k] || (d && d >= from && d <= to)) {
                    seen[k] = true
                    out.push(c)
                }
            })
            if (--left === 0) finish()
        }, function () { if (--left === 0) finish() })
    })

    function finish() {
        out.sort(function (a, b) { return dateOf(a) < dateOf(b) ? 1 : -1 })
        done(out.slice(0, 40))
    }
}

function serverFeed(done, fallback) {
    server.request('GET', '/feed?limit=40', null, function (json) {
        var items = (json && json.items) || []
        if (!items.length) return fallback()
        var seen = {}
        done(items.map(function (it) { return it.credit }).filter(function (c) {
            var k = c.media_type + ':' + c.id
            if (seen[k]) return false
            seen[k] = true
            return true
        }))
    }, fallback)
}

export function init() {
    if (!Lampa.ContentRows) return

    Lampa.ContentRows.add({
        name: 'actors_favorite',
        title: t('actors_favorite'),
        index: 1,
        screen: ['main'],
        call: function () {
            var fav = store.getFavorite()
            if (!fav) return
            return function (call) {
                tmdb.credits(fav.id, function (cast) {
                    var list = cast.filter(function (c) { return c.poster_path && !isNoise(c) }).sort(function (a, b) { return dateOf(a) < dateOf(b) ? 1 : -1 })
                    if (!list.length) return call()
                    call({ title: '★ ' + t('actors_favorite') + ': ' + fav.name, results: list.slice(0, 20).map(toCard), total_pages: 1 })
                }, function () { call() })
            }
        }
    })

    Lampa.ContentRows.add({
        name: 'actors_feed',
        title: t('actors_feed'),
        index: 2,
        screen: ['main'],
        call: function () {
            if (!store.list().length) return
            return function (call) {
                var deliver = function (list) {
                    if (!list.length) return call()
                    call({ title: t('actors_feed'), results: list.map(toCard), total_pages: 1 })
                }
                var local = function () { localFeed(deliver) }
                if (server.linked()) serverFeed(deliver, local)
                else local()
            }
        }
    })
}
