// Чисті функції над фільмографією: статистика, фільтри, спільні роботи.
import { year, creditKey } from './utils'

function today() {
    return new Date().toISOString().slice(0, 10)
}

function dateOf(c) {
    return c.release_date || c.first_air_date || ''
}

// Шум: ток-шоу, новини, реаліті, «грає самого себе», архівні кадри (як на сервері)
var NOISE_GENRES = [10763, 10764, 10767]
var SELF_RE = /^(self|himself|herself|themselves|себе|сам|сама)(\s|,|\(|-|$)|archive footage|архівн/i

export function isNoise(c) {
    var g = c.genre_ids || []
    for (var i = 0; i < g.length; i++) if (NOISE_GENRES.indexOf(g[i]) >= 0) return true
    return SELF_RE.test(c.character || '')
}

// Рейтинг TMDB рахуємо лише для робіт з достатньою кількістю голосів
var MIN_VOTES = 30

export function stats(all, seenFn) {
    var cast = all.filter(function (c) { return !isNoise(c) })
    var t = today()
    var out = { works: cast.length, movies: 0, tv: 0, avg: 0, best: null, latest: null, from: 0, to: 0, seen: 0 }
    var sum = 0, n = 0
    for (var i = 0; i < cast.length; i++) {
        var c = cast[i]
        if (c.media_type === 'tv') out.tv++
        else out.movies++
        if (seenFn && seenFn(c)) out.seen++
        if (c.vote_count >= MIN_VOTES && c.vote_average > 0) {
            sum += c.vote_average
            n++
            if (c.media_type !== 'tv' && (!out.best || c.vote_average > out.best.vote_average)) out.best = c
        }
        var d = dateOf(c)
        if (d && d <= t) {
            if (!out.latest || d > dateOf(out.latest)) out.latest = c
            var y = year(c)
            if (y) {
                if (!out.from || y < out.from) out.from = y
                if (y > out.to) out.to = y
            }
        }
    }
    out.avg = n ? Math.round((sum / n) * 10) / 10 : 0
    return out
}

// filter: { type: 'all'|'movie'|'tv', from: number|0, to: number|0, minRating: number, lead: boolean }
export var LEAD_ORDER = 3 // order 0..2 — головні ролі

export function applyFilter(cast, f) {
    return cast.filter(function (c) {
        if (f.type && f.type !== 'all' && c.media_type !== f.type) return false
        var y = year(c)
        if (f.from && (!y || y < f.from)) return false
        if (f.to && (!y || y > f.to)) return false
        if (f.minRating && !(c.vote_average >= f.minRating)) return false
        // «грає себе» / архівні кадри — не роль, навіть якщо order = 0
        if (f.lead && (!(typeof c.order === 'number' && c.order < LEAD_ORDER) || isNoise(c))) return false
        return true
    }).sort(function (a, b) {
        var da = dateOf(a), db = dateOf(b)
        if (!da && db) return -1 // анонси без дати — вгорі
        if (da && !db) return 1
        return da < db ? 1 : da > db ? -1 : 0
    })
}

export function common(castA, castB) {
    var map = {}
    for (var i = 0; i < castA.length; i++) map[creditKey(castA[i])] = castA[i]
    var out = []
    for (var j = 0; j < castB.length; j++) {
        var a = map[creditKey(castB[j])]
        // ток-шоу, документалки «про себе», архівні кадри — не спільна робота
        if (a && !isNoise(a) && !isNoise(castB[j])) out.push({ credit: a, roleA: a.character || '', roleB: castB[j].character || '' })
    }
    out.sort(function (x, y) { return dateOf(x.credit) < dateOf(y.credit) ? 1 : -1 })
    return out
}

export function yearRange(cast) {
    var min = 0, max = 0
    for (var i = 0; i < cast.length; i++) {
        var y = year(cast[i])
        if (!y) continue
        if (!min || y < min) min = y
        if (y > max) max = y
    }
    return { min: min, max: max }
}

// «Часто знімається з»: works = [{ credit, cast: [{ id, name, profile_path, order, popularity }] }]
// Рахуємо лише помітні ролі (order < maxOrder), щоб масовка не потрапляла в рейтинг.
export function rankCostars(selfId, works, opts) {
    opts = opts || {}
    var maxOrder = opts.maxOrder || 15
    var minCount = opts.minCount || 2
    var limit = opts.limit || 15
    var byId = {}
    for (var i = 0; i < works.length; i++) {
        var w = works[i]
        var seenHere = {}
        var cast = w.cast || []
        for (var j = 0; j < cast.length; j++) {
            var p = cast[j]
            if (!p || !p.id || p.id == selfId || seenHere[p.id]) continue
            if (typeof p.order === 'number' && p.order >= maxOrder) continue
            if (isNoise(p)) continue
            seenHere[p.id] = true
            var e = byId[p.id]
            if (!e) {
                e = byId[p.id] = { person: { id: p.id, name: p.name, profile_path: p.profile_path, known_for_department: p.known_for_department || 'Acting' }, count: 0, popularity: p.popularity || 0, works: [] }
            }
            e.count++
            e.works.push(w.credit.title || w.credit.name || '')
        }
    }
    var list = []
    for (var k in byId) if (byId[k].count >= minCount) list.push(byId[k])
    list.sort(function (a, b) { return b.count - a.count || b.popularity - a.popularity })
    return list.slice(0, limit)
}
