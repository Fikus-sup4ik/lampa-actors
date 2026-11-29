// TMDB через вбудований механізм Lampa (ключ, мова tmdb_lang, проксі — усе робить Lampa).
// Lampa.Api.sources.tmdb.get(method, params, ok, err, cache)

import { creditKey } from '../utils'

function source() {
    return Lampa.Api.sources.tmdb
}

export function get(method, params, ok, err, cacheMinutes) {
    source().get(method, params || {}, ok, err || function () {}, cacheMinutes ? { life: cacheMinutes } : false)
}

// Фільмографія як акторa: масив cast з media_type, order, character
export function credits(personId, ok, err) {
    get('person/' + personId + '/combined_credits', {}, function (json) {
        var cast = (json && json.cast) || []
        // прибираємо дублікати (одна робота може бути кілька разів з різними ролями)
        var seen = {}, out = []
        for (var i = 0; i < cast.length; i++) {
            var c = cast[i]
            if (!c || !c.id || c.adult) continue
            var k = creditKey(c)
            if (seen[k]) continue
            seen[k] = true
            out.push(c)
        }
        ok(out)
    }, err, 60 * 6)
}

export function person(personId, ok, err) {
    get('person/' + personId, {}, ok, err, 60 * 24)
}

// period: 'day' | 'week' | 'popular'
export function topPeople(period, page, ok, err) {
    var method = period === 'popular' ? 'person/popular' : 'trending/person/' + period
    get(method, { page: page || 1 }, function (json) {
        ok({
            results: ((json && json.results) || []).filter(function (p) { return !p.adult }),
            total_pages: (json && json.total_pages) || 1
        })
    }, err, 60)
}
