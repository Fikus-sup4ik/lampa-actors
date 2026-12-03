// Wikidata: родина (подружжя, діти, батьки, брати/сестри), нагороди, громадянство, зріст.
// Без ключів; CORS дозволено (origin=*). Зв'язок з TMDB — властивість P4985 (TMDB person ID).
// 3 короткі запити: пошук QID за TMDB id → claims актора → підписи + TMDB id / стать родичів.

import { langCode } from '../lang'

var API = 'https://www.wikidata.org/w/api.php'
var SPARQL = 'https://query.wikidata.org/sparql'
var CACHE_KEY = 'actors_wd2'
var CACHE_DAYS = 7
var CACHE_MAX = 80
var MALE = 'Q6581097'
var FEMALE = 'Q6581072'

// порядок показу: пара, діти, батьки, брати/сестри
var FAMILY = [
    ['P26', 'spouse'],
    ['P451', 'partner'],
    ['P40', 'child'],
    ['P22', 'father'],
    ['P25', 'mother'],
    ['P3373', 'sibling']
]
var AWARDS_MAX = 40

// Відповідь гарантовано приходить рівно один раз: на деяких ТВ запит «висне» без onerror/ontimeout,
// тому є власний таймер
function xhr(url, headers, ok, err) {
    var finished = false
    var timer
    var finish = function (fn, arg) {
        if (finished) return
        finished = true
        clearTimeout(timer)
        try { fn(arg) } catch (e) { if (fn !== err) err() }
    }
    timer = setTimeout(function () {
        finish(err)
        try { x.abort() } catch (e) {}
    }, 12000)
    try {
        var x = new XMLHttpRequest()
        x.open('GET', url, true)
        try { x.timeout = 11000 } catch (e) {}
        for (var h in headers) x.setRequestHeader(h, headers[h])
        x.onload = function () {
            if (x.status !== 200) return finish(err)
            var json
            try { json = JSON.parse(x.responseText) } catch (e) { return finish(err) }
            finish(ok, json)
        }
        x.onerror = x.ontimeout = x.onabort = function () { finish(err) }
        x.send()
    } catch (e) {
        finish(err)
    }
}

function api(params, ok, err) {
    var q = []
    params.format = 'json'
    params.origin = '*'
    for (var k in params) q.push(k + '=' + encodeURIComponent(params[k]))
    xhr(API + '?' + q.join('&'), {}, ok, err)
}

function idOf(snak) {
    var v = snak && snak.datavalue && snak.datavalue.value
    return v && v.id ? v.id : ''
}

function yearOf(qualifiers, prop) {
    var q = qualifiers && qualifiers[prop] && qualifiers[prop][0]
    var v = q && q.datavalue && q.datavalue.value
    var m = v && typeof v.time === 'string' ? v.time.match(/^[+-]?(\d{4})/) : null
    return m ? parseInt(m[1], 10) : 0
}

// Чисті функції (тестуються без мережі)

// claims актора → { family: [{ qid, kind, from, to }], awards: [qid], countries: [qid], height }
export function parseClaims(claims) {
    claims = claims || {}
    var seenQ = {}
    var family = []
    FAMILY.forEach(function (pair) {
        ;(claims[pair[0]] || []).forEach(function (c) {
            var q = idOf(c.mainsnak)
            if (!q || seenQ[q] || c.rank === 'deprecated') return
            seenQ[q] = true
            family.push({ qid: q, kind: pair[1], from: yearOf(c.qualifiers, 'P580'), to: yearOf(c.qualifiers, 'P582') })
        })
    })
    var list = function (prop, max) {
        var out = [], s = {}
        ;(claims[prop] || []).forEach(function (c) {
            var q = idOf(c.mainsnak)
            if (q && !s[q] && c.rank !== 'deprecated' && out.length < max) {
                s[q] = true
                out.push(q)
            }
        })
        return out
    }
    return { family: family, awards: list('P166', AWARDS_MAX), countries: list('P27', 3), height: heightOf(claims.P2048) }
}

// зріст у см: Wikidata зберігає і в метрах (Q11573), і в сантиметрах (Q174728)
export function heightOf(list) {
    var c = list && list[0]
    var v = c && c.mainsnak && c.mainsnak.datavalue && c.mainsnak.datavalue.value
    var n = v ? parseFloat(v.amount) : 0
    if (!(n > 0)) return 0
    if (n < 3) n = n * 100
    return n >= 100 && n <= 250 ? Math.round(n) : 0
}

// людська назва зв'язку з урахуванням статі й розлучення
var REL = {
    spouse:  { m: 'actors_rel_husband', f: 'actors_rel_wife', x: 'actors_rel_spouse' },
    partner: { m: 'actors_rel_partner_m', f: 'actors_rel_partner_f', x: 'actors_rel_partner_m' },
    child:   { m: 'actors_rel_son', f: 'actors_rel_daughter', x: 'actors_rel_child' },
    father:  { m: 'actors_rel_father', f: 'actors_rel_father', x: 'actors_rel_father' },
    mother:  { m: 'actors_rel_mother', f: 'actors_rel_mother', x: 'actors_rel_mother' },
    sibling: { m: 'actors_rel_brother', f: 'actors_rel_sister', x: 'actors_rel_sibling' }
}

export function relationKey(m) {
    var r = REL[m.kind] || REL.sibling
    var key = m.gender === 'm' ? r.m : m.gender === 'f' ? r.f : r.x
    return (m.kind === 'spouse' || m.kind === 'partner') && m.to ? key + '_ex' : key
}

function labelLangs() {
    var c = langCode()
    return c === 'en' ? ['en'] : [c, 'en', c === 'uk' ? 'ru' : 'uk']
}

function pickLabel(entity) {
    var l = (entity && entity.labels) || {}
    var langs = labelLangs()
    for (var i = 0; i < langs.length; i++) if (l[langs[i]]) return l[langs[i]].value
    for (var k in l) return l[k].value
    return ''
}

// головні премії — нагору списку (Wikidata віддає в довільному порядку)
var MAJOR = [/оскар|academy award|оскар/i, /глобус|golden globe/i, /емм[іи]|emmy/i, /bafta/i, /канн|cannes|пальмов/i, /венец|venice|золот(ий|ой) лев/i, /берлін|berlin|ведмід|медвед/i, /grammy|гремм|грэмм/i, /tony|тоні/i, /sag award|гільдії акторів|гильдии актёров/i]

export function majorRank(name) {
    if (/raspberry|малин/i.test(name)) return 99
    for (var i = 0; i < MAJOR.length; i++) if (MAJOR[i].test(name)) return i
    return 50
}

export function isMajorAward(name) {
    return majorRank(name) < 50
}

export function sortAwards(names) {
    return names.map(function (n, i) { return { n: n, i: i, r: majorRank(n) } })
        .sort(function (a, b) { return a.r - b.r || a.i - b.i })
        .map(function (x) { return x.n })
}

// ---------- кеш ----------

function cacheGet(id) {
    try {
        var all = Lampa.Storage.get(CACHE_KEY, '{}') || {}
        var e = all[id + ':' + langCode()]
        return e && e.d && Date.now() - e.t < CACHE_DAYS * 864e5 ? e.d : null
    } catch (err) {
        return null
    }
}

// кеш необов'язковий: переповнене сховище на ТВ не повинне ламати показ
function cachePut(id, data) {
    try {
        cacheWrite(id, data)
    } catch (e) {}
}

function cacheWrite(id, data) {
    var all = Lampa.Storage.get(CACHE_KEY, '{}') || {}
    all[id + ':' + langCode()] = { t: Date.now(), d: data }
    var keys = Object.keys(all)
    if (keys.length > CACHE_MAX) {
        keys.sort(function (a, b) { return all[a].t - all[b].t })
        keys.slice(0, keys.length - CACHE_MAX).forEach(function (k) { delete all[k] })
    }
    Lampa.Storage.set(CACHE_KEY, all)
}

// ---------- запит ----------

// TMDB id і стать родичів (один маленький SPARQL; якщо впаде — показуємо без них)
function relativesInfo(qids, ok) {
    if (!qids.length) return ok({})
    var q = 'SELECT ?item ?tmdb ?g WHERE { VALUES ?item {' + qids.map(function (x) { return 'wd:' + x }).join(' ') +
        '} OPTIONAL { ?item wdt:P4985 ?tmdb } OPTIONAL { ?item wdt:P21 ?g } }'
    xhr(SPARQL + '?format=json&query=' + encodeURIComponent(q), { Accept: 'application/sparql-results+json' }, function (json) {
        var out = {}
        ;((json && json.results && json.results.bindings) || []).forEach(function (b) {
            var qid = b.item.value.split('/').pop()
            var o = out[qid] || (out[qid] = {})
            if (b.tmdb && !o.tmdb) o.tmdb = parseInt(b.tmdb.value, 10) || 0
            if (b.g) {
                var g = b.g.value.split('/').pop()
                o.gender = g === MALE ? 'm' : g === FEMALE ? 'f' : ''
            }
        })
        ok(out)
    }, function () { ok({}) })
}

// ok(info | null); info = { qid, family: [{ qid, name, kind, gender, tmdb, from, to }], awards: [назви], countries: [назви], height }
export function personInfo(tmdbId, ok) {
    var cached = cacheGet(tmdbId)
    if (cached) return ok(cached.qid ? cached : null)
    var empty = function () { ok(null) } // мережеву помилку не кешуємо
    api({ action: 'query', list: 'search', srsearch: 'haswbstatement:P4985=' + tmdbId, srlimit: 1 }, function (s) {
        var hit = s && s.query && s.query.search && s.query.search[0]
        if (!hit) {
            cachePut(tmdbId, { qid: '' })
            return ok(null)
        }
        var qid = hit.title
        api({ action: 'wbgetentities', ids: qid, props: 'claims' }, function (e) {
            var ent = e && e.entities && e.entities[qid]
            if (!ent) return empty()
            var parsed = parseClaims(ent.claims)
            var famIds = parsed.family.map(function (f) { return f.qid }).slice(0, 30)
            var ids = famIds.concat(parsed.countries, parsed.awards).slice(0, 50)
            var finish = function (labels, rel) {
                var name = function (q) { return pickLabel(labels[q]) }
                var info = {
                    qid: qid,
                    family: parsed.family.slice(0, 30).map(function (f) {
                        var r = rel[f.qid] || {}
                        var en = labels[f.qid] && labels[f.qid].labels && labels[f.qid].labels.en
                        return { qid: f.qid, name: name(f.qid), name_en: en ? en.value : '', kind: f.kind, gender: r.gender || '', tmdb: r.tmdb || 0, from: f.from, to: f.to }
                    }).filter(function (f) { return f.name && !/^Q\d+$/.test(f.name) }),
                    awards: sortAwards(parsed.awards.map(name).filter(Boolean)),
                    countries: parsed.countries.map(name).filter(Boolean),
                    height: parsed.height
                }
                cachePut(tmdbId, info)
                ok(info)
            }
            if (!ids.length) return finish({}, {})
            api({ action: 'wbgetentities', ids: ids.join('|'), props: 'labels', languages: 'uk|en|ru' }, function (l) {
                var labels = (l && l.entities) || {}
                relativesInfo(famIds, function (rel) { finish(labels, rel) })
            }, empty)
        }, empty)
    }, empty)
}
