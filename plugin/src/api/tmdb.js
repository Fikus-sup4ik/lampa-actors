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
    }, err, 60 * 3)
}

export function person(personId, ok, err) {
    get('person/' + personId, {}, ok, err, 60 * 24)
}

// period: 'day' | 'week' | 'popular'
// Корейський актор: відомий здебільшого корейськими роботами (original_language 'ko')
// або ім'я написане хангилем. Налаштування «Приховати корейських акторів у Топі».
export function isKorean(p) {
    if (/[가-힯ᄀ-ᇿ]/.test((p.name || '') + (p.original_name || ''))) return true
    var kf = p.known_for || []
    if (!kf.length) return false
    var ko = 0
    for (var i = 0; i < kf.length; i++) if (kf[i] && kf[i].original_language === 'ko') ko++
    return ko * 2 >= kf.length
}

// Ім'я лише азійськими письменами (ієрогліфи/кана/хангиль), без латиниці й кирилиці —
// у трендах це переважно неперекладений нішевий (часто дорослий) японський контент
export function untranslatedAsian(p) {
    var n = p.name || ''
    return /[぀-ヿ一-鿿가-힯]/.test(n) && !/[A-Za-zЀ-ӿ]/.test(n)
}

export function topPeople(period, page, ok, err) {
    var method = period === 'popular' ? 'person/popular' : 'trending/person/' + period
    get(method, { page: page || 1 }, function (json) {
        var hideKo = Lampa.Storage.field('actors_hide_ko') !== false
        ok({
            results: ((json && json.results) || []).filter(function (p) {
                if (p.adult) return false
                if (!p.profile_path && !(p.known_for && p.known_for.length)) return false // порожні записи
                return !(hideKo && (isKorean(p) || untranslatedAsian(p)))
            }),
            total_pages: (json && json.total_pages) || 1
        })
    }, err, 60)
}

// Акторський склад роботи (для «Часто знімається з»). Серіали — aggregate_credits (усі сезони).
export function castOf(credit, ok, err) {
    var tv = credit.media_type === 'tv'
    var method = (tv ? 'tv/' : 'movie/') + credit.id + (tv ? '/aggregate_credits' : '/credits')
    get(method, {}, function (json) {
        var cast = ((json && json.cast) || []).map(function (p) {
            return {
                id: p.id,
                name: p.name,
                profile_path: p.profile_path,
                order: p.order,
                popularity: p.popularity,
                known_for_department: p.known_for_department,
                character: p.character || (p.roles && p.roles[0] && p.roles[0].character) || ''
            }
        })
        ok(cast)
    }, err, 60 * 24 * 7)
}

// Пошук актора за ім'ям
export function searchPeople(query, ok, err) {
    get('search/person', { query: encodeURIComponent(query), include_adult: 'false' }, function (json) {
        ok(((json && json.results) || []).filter(function (p) { return !p.adult && (p.known_for_department === 'Acting' || p.profile_path) }))
    }, err, 60)
}
