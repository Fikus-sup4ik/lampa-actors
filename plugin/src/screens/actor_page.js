// Власна сторінка актора: шапка з фото й статистикою, дії та горизонтальні рядки робіт.
// Підміняє стандартний компонент Lampa 'actor' (див. extras.js), стандартний лишається запасним.
import * as store from '../store'
import * as tmdb from '../api/tmdb'
import * as seen from '../seen'
import * as wikidata from '../api/wikidata'
import { stats, isNoise, rankCostars } from '../filmography'
import { t, tmdbLang, langCode } from '../lang'
import { createScreen, workTile, actorTile } from '../ui/screen'
import { openRating, notifyToggle } from '../ui/actions'
import { pickSecond } from './common'
import { escape, creditKey } from '../utils'

var ROW_LIMIT = 30

function today() {
    return new Date().toISOString().slice(0, 10)
}

function dateOf(c) {
    return c.release_date || c.first_air_date || ''
}

function byDateDesc(a, b) {
    var da = dateOf(a), db = dateOf(b)
    return da < db ? 1 : da > db ? -1 : 0
}

function formatDate(str) {
    if (!str) return ''
    try {
        var p = Lampa.Utils.parseTime(str)
        return (p.short + ' ' + str.slice(0, 4)).toLowerCase()
    } catch (e) {
        return str
    }
}

export function age(birthday, deathday) {
    if (!birthday) return 0
    var end = deathday ? new Date(deathday) : new Date()
    var b = new Date(birthday)
    var a = end.getFullYear() - b.getFullYear()
    if (end.getMonth() < b.getMonth() || (end.getMonth() === b.getMonth() && end.getDate() < b.getDate())) a--
    return a > 0 && a < 130 ? a : 0
}

export function yearsWord(n) {
    var code = langCode()
    if (code === 'en') return n === 1 ? 'year' : 'years'
    var m10 = n % 10, m100 = n % 100
    var forms = code === 'ru' ? ['год', 'года', 'лет'] : ['рік', 'роки', 'років']
    if (m10 === 1 && m100 !== 11) return forms[0]
    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return forms[1]
    return forms[2]
}

function department(d) {
    var k = { Acting: 'actors_dept_acting', Directing: 'actors_dept_directing', Writing: 'actors_dept_writing', Production: 'actors_dept_production' }[d]
    return k ? t(k) : (d || '')
}

export function ActorPage(object) {
    var self = this
    var screen = createScreen(this, object)
    var personId = parseInt(object.id, 10)
    var person = null
    var cast = []
    var rows = [] // горизонтальні Lampa.Scroll — знищуємо в destroy
    var buttons = {}
    var backdrop = ''
    var wd = null // дані Wikidata (родина, нагороди…), приходять у фоні
    var metaEl = null
    var metaBase = []

    screen.toolbar.addClass('hide')
    screen.root.addClass('actors-page')

    function personRef() {
        return { id: personId, name: person.name, profile_path: person.profile_path, known_for_department: person.known_for_department }
    }

    // ---------- шапка ----------

    function button(icon, text, onEnter, cls) {
        var b = $('<div class="actors-hbtn selector ' + (cls || '') + '"><span class="actors-hbtn__ico">' + icon + '</span><span class="actors-hbtn__text"></span></div>')
        b.find('.actors-hbtn__text').text(text)
        b.on('hover:enter', onEnter)
        screen.focusable(b)
        return b
    }

    function paintButtons() {
        var sub = store.get(personId)
        buttons.sub.toggleClass('actors-hbtn--active', !!sub)
        buttons.sub.find('.actors-hbtn__text').text(t(sub ? 'actors_unsubscribe' : 'actors_subscribe'))
        buttons.fav.toggleClass('actors-hbtn--gold', !!(sub && sub.favorite))
        buttons.fav.find('.actors-hbtn__text').text(t(sub && sub.favorite ? 'actors_favorite' : 'actors_favorite_set'))
        buttons.rate.find('.actors-hbtn__text').text(sub && sub.rating ? sub.rating + ' / 10' : t('actors_rate_do'))
    }

    function openBio() {
        var text = person.biography || t('actors_bio_empty')
        Lampa.Modal.open({
            title: person.name,
            size: 'large',
            html: $('<div class="about actors-bio-full"></div>').html(escape(text).replace(/\n/g, '<br>')),
            onBack: function () {
                Lampa.Modal.close()
                Lampa.Controller.toggle('content')
            }
        })
    }

    function hero(s) {
        var a = age(person.birthday, person.deathday)
        var meta = []
        if (person.birthday) meta.push('🎂 ' + formatDate(person.birthday) + (a && !person.deathday ? ' (' + a + ' ' + yearsWord(a) + ')' : ''))
        if (person.deathday) meta.push('✝ ' + formatDate(person.deathday) + (a ? ' (' + a + ' ' + yearsWord(a) + ')' : ''))
        if (person.place_of_birth) meta.push('📍 ' + person.place_of_birth)

        var upcoming = cast.filter(function (c) { return !isNoise(c) && (!dateOf(c) || dateOf(c) > today()) }).length
        var chips = [
            s.works + ' ' + t('actors_chip_works'),
            s.avg ? '⭐ ' + s.avg.toFixed(1) : '',
            s.from ? s.from + (s.to && s.to !== s.from ? '–' + s.to : '') : '',
            s.seen ? '👁 ' + s.seen + ' ' + t('actors_chip_seen') : '',
            upcoming ? '🔜 ' + upcoming + ' ' + t('actors_chip_upcoming') : ''
        ].filter(Boolean)

        // TMDB не має «оригінального імені» — беремо латинський варіант з also_known_as
        // ім'я англійською (з англомовного запиту TMDB), якщо відрізняється від локалізованого
        var orig = person.name_en && person.name_en !== person.name ? person.name_en : ''
        var html = $(
            '<div class="actors-hero">' +
                '<div class="actors-hero__bg"></div>' +
                '<div class="actors-hero__body">' +
                    '<div class="actors-hero__photo"><img src="./img/actor.svg" /></div>' +
                    '<div class="actors-hero__info">' +
                        '<div class="actors-hero__dept"></div>' +
                        '<div class="actors-hero__name"></div>' +
                        '<div class="actors-hero__orig"></div>' +
                        '<div class="actors-hero__meta"></div>' +
                        '<div class="actors-hero__bio"></div>' +
                        '<div class="actors-hero__chips"></div>' +
                        '<div class="actors-hero__buttons"></div>' +
                    '</div>' +
                '</div>' +
            '</div>'
        )
        html.find('.actors-hero__dept').text(department(person.known_for_department) + '  ·  v4')
        html.find('.actors-hero__name').text(person.name)
        if (orig) html.find('.actors-hero__orig').text(orig)
        else html.find('.actors-hero__orig').remove()
        metaEl = html.find('.actors-hero__meta')
        metaBase = meta
        paintMeta()
        if (person.biography) html.find('.actors-hero__bio').text(person.biography)
        else html.find('.actors-hero__bio').remove()
        var chipBox = html.find('.actors-hero__chips')
        chips.forEach(function (c) { chipBox.append($('<span class="actors-chip"></span>').text(c)) })

        if (backdrop) html.find('.actors-hero__bg').css('background-image', 'url(' + Lampa.Api.img(backdrop, 'w1280') + ')')
        var img = html.find('.actors-hero__photo img')
        img.on('error', function () { img.attr('src', './img/actor.svg') })
        if (person.profile_path) img.attr('src', Lampa.Api.img(person.profile_path, 'w500'))

        var box = html.find('.actors-hero__buttons')
        buttons.sub = button('🔔', '', function () {
            var on = store.toggle(personRef())
            notifyToggle(personRef(), on)
            paintButtons()
        }, 'actors-hbtn--primary')
        buttons.fav = button('★', '', function () {
            var sub = store.get(personId)
            store.setFavorite(personRef(), !(sub && sub.favorite))
            paintButtons()
        })
        buttons.rate = button('🏅', '', function () { openRating(personRef(), paintButtons) })
        box.append(buttons.sub, buttons.fav, buttons.rate)
        box.append(button('📖', t('actors_bio'), openBio))
        box.append(button('🎛', t('actors_filters'), function () {
            Lampa.Activity.push({ url: '', title: person.name + ' — ' + t('actors_filmography'), component: 'actors_filmography', person: personRef(), page: 1 })
        }))
        box.append(button('📅', t('actors_chrono'), openChrono))
        box.append(button('🎲', t('actors_pick'), pickWatch))
        buttons.pick = box.children().last()
        box.append(button('👥', t('actors_common'), function () { pickSecond(personRef()) }))
        if (Lampa.Component.get('actors_native_actor')) {
            box.append(button('↩', t('actors_classic'), function () {
                Lampa.Activity.push({ url: '', title: person.name, component: 'actors_native_actor', id: personId, job: object.job || 'acting', source: 'tmdb', page: 1 })
            }))
        }
        paintButtons()
        return html
    }

    // ---------- Wikidata: країна, зріст, нагороди, родина ----------

    function paintMeta() {
        if (!metaEl) return
        var m = metaBase.slice()
        if (wd && wd.countries.length) m.push('🌍 ' + wd.countries.join(', '))
        if (wd && wd.height) m.push('📏 ' + wd.height + ' ' + t('actors_height_cm'))
        metaEl.text(m.join('   ·   '))
    }

    // список нагород — у бічному меню Lampa (Select): гортається пультом, Back закриває
    function openAwards() {
        var list = wikidata.sortAwards((wd && wd.awards) || [])
        var back = Lampa.Controller.enabled().name
        var close = function () { Lampa.Controller.toggle(back) }
        var items = list.map(function (a) { return { title: (wikidata.isMajorAward(a) ? '🏆 ' : '🎖 ') + a } })
        if (!items.length) items.push({ title: t('actors_awards_none') })
        items.push({ title: t('actors_wd_source'), subtitle: '' })
        Lampa.Select.show({
            title: t('actors_awards') + ' (' + list.length + ')',
            items: items,
            onSelect: close,
            onBack: close
        })
    }

    function relSub(m) {
        var years = m.from ? m.from + '–' + (m.to || '') : ''
        return t(wikidata.relationKey(m)) + (years ? ' · ' + years : '')
    }

    // TMDB: 1 — жінка, 2 — чоловік
    function tmdbGender(g) {
        return g === 1 ? 'f' : g === 2 ? 'm' : ''
    }

    function normName(n) {
        return String(n || '').toLowerCase().replace(/[^a-zа-яіїєґё0-9]+/gi, ' ').trim()
    }

    // TMDB-людина з тим самим ім'ям (англійською або мовою інтерфейсу); ok(true/false)
    function resolveByName(m, ok) {
        var names = [normName(m.name_en), normName(m.name)].filter(Boolean)
        var q = m.name_en || m.name
        if (!q) return ok(false)
        tmdb.searchPeople(q, function (list) {
            var hit = null
            for (var i = 0; i < list.length && !hit; i++) {
                if (names.indexOf(normName(list[i].name)) >= 0 || names.indexOf(normName(list[i].original_name)) >= 0) hit = list[i]
            }
            if (hit) {
                m.tmdb = hit.id
                if (hit.profile_path) m.profile_path = hit.profile_path
                if (!m.gender) m.gender = tmdbGender(hit.gender)
            }
            ok(!!hit)
        }, function () { ok(false) })
    }

    function familyTile(m) {
        var el = actorTile({ name: m.name, profile_path: m.profile_path || '' }, { sub: relSub(m) })
        if (!m.tmdb) el.addClass('actors-tile--plain')
        var open = function () { Lampa.Router.call('actor', { id: m.tmdb, name: m.name }) }
        el.on('hover:enter', function () {
            if (m.tmdb) return open()
            // ще раз спробувати знайти в TMDB (мережа могла бути недоступна під час завантаження)
            resolveByName(m, function (found) {
                if (found) open()
                else Lampa.Noty.show(m.name + ': ' + t('actors_rel_not_actor'))
            })
        })
        return el
    }

    var FAMILY_WAIT = 20000 // далі не чекаємо: показуємо, що є, або прибираємо рядок

    function loadFamily(slot) {
        var fam = null
        var rendered = false
        var render = function () {
            if (rendered || !screen.alive()) return
            rendered = true
            clearTimeout(safety)
            if (!fam || !fam.length) {
                slot.remove()
            } else {
                slot.removeClass('actors-row--loading')
                row(t('actors_row_family'), fam, familyTile, null, slot)
            }
            screen.refresh()
        }
        // запасний вихід: якщо якийсь запит на ТВ так і не відповів — рядок не висить вічно на «…»
        var safety = setTimeout(render, FAMILY_WAIT)

        wikidata.personInfo(personId, function (info) {
            if (!screen.alive() || rendered) return
            try {
                wd = info
                if (!info) return render()
                paintMeta()
                // кнопку «Нагороди» додаємо лише коли вони є (прихована кнопка заважала б навігації)
                if (info.awards.length && buttons.pick && !buttons.awards) {
                    buttons.awards = button('🏆', t('actors_awards') + ' · ' + info.awards.length, openAwards)
                    buttons.pick.after(buttons.awards)
                    screen.refresh()
                }
                fam = info.family
                if (!fam.length) return render()
                // фото родичів, що мають сторінку в TMDB. Якщо TMDB id з Wikidata не прийшов
                // (запит до query.wikidata.org впав) — шукаємо людину в TMDB за точним ім'ям
                var left = 1
                var done = function () {
                    if (--left <= 0) render()
                }
                fam.forEach(function (m) {
                    left++
                    var once = false
                    var step = function () {
                        if (once) return
                        once = true
                        done()
                    }
                    if (m.tmdb) {
                        tmdb.person(m.tmdb, function (p) {
                            if (p && p.profile_path) m.profile_path = p.profile_path
                            if (p && p.name) m.name = p.name
                            if (p && !m.gender) m.gender = tmdbGender(p.gender)
                            step()
                        }, step)
                    } else {
                        resolveByName(m, step)
                    }
                })
                done()
            } catch (e) {
                fam = null
                render()
            }
        })
    }

    // ---------- «Що подивитися»: найкраще непереглянуте ----------

    function pickWatch() {
        var back = Lampa.Controller.enabled().name
        var now = today()
        var pool = cast.filter(function (c) {
            return !isNoise(c) && dateOf(c) && dateOf(c) <= now && !seen.isSeen(c) && (c.vote_count || 0) >= 50
        }).sort(function (a, b) {
            return (b.vote_average || 0) * Math.log(b.vote_count || 1) - (a.vote_average || 0) * Math.log(a.vote_count || 1)
        }).slice(0, 12)
        var restore = function () { Lampa.Controller.toggle(back) }
        if (!pool.length) return Lampa.Noty.show(t('actors_pick_none'))
        var shown = []
        var show = function () {
            var rest = pool.filter(function (c) { return shown.indexOf(c) < 0 })
            if (!rest.length) { shown = []; rest = pool }
            var c = rest[Math.floor(Math.random() * rest.length)]
            shown.push(c)
            var y = dateOf(c).slice(0, 4)
            var items = [{ title: '▶ ' + (c.title || c.name) + ' (' + y + ')', subtitle: [c.media_type === 'tv' ? t('actors_filter_tv') : t('actors_filter_movie'), c.vote_average ? '⭐ ' + (Math.round(c.vote_average * 10) / 10) : '', c.character || ''].filter(Boolean).join(' · '), action: 'open' }]
            if (pool.length > 1) items.push({ title: '🎲 ' + t('actors_pick_again'), action: 'again' })
            Lampa.Select.show({
                title: t('actors_pick_title'),
                items: items,
                onSelect: function (it) {
                    if (it.action === 'again') return show()
                    restore()
                    Lampa.Router.call('full', {
                        id: c.id, name: c.name, title: c.title, original_title: c.original_title,
                        original_name: c.original_name || (c.media_type === 'tv' ? (c.name || ' ') : undefined),
                        poster_path: c.poster_path, source: 'tmdb'
                    })
                },
                onBack: restore
            })
        }
        show()
    }

    function openChrono() {
        Lampa.Activity.push({
            url: '', title: person.name + ' — ' + t('actors_chrono'), component: 'actors_chrono',
            person: { id: personId, name: person.name, birthday: person.birthday || '', deathday: person.deathday || '' }, page: 1
        })
    }

    // ---------- рядки ----------

    function row(title, items, make, more, slot) {
        if (!items.length) {
            if (slot) slot.remove()
            return
        }
        var wrap = $('<div class="actors-row"><div class="actors-row__head"><div class="actors-row__title"></div><div class="actors-row__count"></div></div></div>')
        wrap.find('.actors-row__title').text(title)
        wrap.find('.actors-row__count').text(items.length)
        var hs = new Lampa.Scroll({ horizontal: true, step: 300 })
        rows.push(hs)
        var line = $('<div class="actors-row__line"></div>')
        // фокус у рядку: горизонтальний скрол — до картки, вертикальний — до всього рядка
        // (зовнішній Scroll не рахує позицію елемента всередині вкладеного скролу)
        var focusIn = function (el) {
            el.on('hover:focus', function () {
                screen.setLast(el)
                hs.update(el, false)
                screen.scroll.update(wrap, true)
            })
        }
        items.slice(0, ROW_LIMIT).forEach(function (it) {
            var el = make(it)
            focusIn(el)
            line.append(el)
        })
        if (more && items.length > ROW_LIMIT) {
            var m = $('<div class="actors-more-tile selector"><div>' + escape(t('actors_all')) + ' →</div><span>' + items.length + '</span></div>')
            m.on('hover:enter', more)
            focusIn(m)
            line.append(m)
        }
        hs.append(line)
        wrap.append(hs.render())
        if (slot) slot.replaceWith(wrap)
        else screen.body.append(wrap)
    }

    // ---------- «Часто знімається з» (рахуємо самі: TMDB такого списку не має) ----------

    var COSTAR_WORKS = 25
    var COSTAR_PARALLEL = 3

    function costarTile(e) {
        var el = actorTile(e.person, { sub: t('actors_costar_together') + ': ' + e.count })
        el.attr('title', e.works.slice(0, 5).join(', '))
        el.on('hover:enter', function () {
            Lampa.Router.call('actor', { id: e.person.id, name: e.person.name, known_for_department: e.person.known_for_department })
        })
        // утримання OK — одразу спільні роботи двох акторів
        el.on('hover:long', function () {
            Lampa.Activity.push({
                url: '', title: person.name + ' + ' + e.person.name, component: 'actors_common',
                a: { id: personId, name: person.name }, b: { id: e.person.id, name: e.person.name }, page: 1
            })
        })
        return el
    }

    function loadCostars(slot, works) {
        var queue = works.slice(0, COSTAR_WORKS)
        var results = []
        var active = 0
        var finished = false
        if (!queue.length) return slot.remove()

        function finish() {
            if (finished || !screen.alive()) return
            finished = true
            var list = rankCostars(personId, results)
            slot.removeClass('actors-row--loading')
            row(t('actors_row_costars'), list, costarTile, null, slot)
            screen.refresh()
        }
        function next() {
            if (!screen.alive()) return
            if (!queue.length) {
                if (active === 0) finish()
                return
            }
            var c = queue.shift()
            active++
            tmdb.castOf(c, function (castList) {
                results.push({ credit: c, cast: castList })
                active--
                next()
            }, function () {
                active--
                next()
            })
        }
        for (var i = 0; i < COSTAR_PARALLEL; i++) next()
    }

    function credit(c, label) {
        return workTile(c, { seen: seen.isSeen(c), seenText: t('actors_seen'), label: label })
    }

    function photo(p) {
        var el = $('<div class="actors-photo selector"><img /></div>')
        el.find('img').attr('src', Lampa.Api.img(p.file_path, 'w300'))
        el.on('hover:enter', function () {
            Lampa.Modal.open({
                title: person.name,
                size: 'large',
                html: $('<div class="actors-photo-full"></div>').append($('<img />').attr('src', Lampa.Api.img(p.file_path, 'original'))),
                onBack: function () {
                    Lampa.Modal.close()
                    Lampa.Controller.toggle('content')
                }
            })
        })
        return el
    }

    function openFiltered() {
        Lampa.Activity.push({ url: '', title: person.name + ' — ' + t('actors_filmography'), component: 'actors_filmography', person: personRef(), page: 1 })
    }

    function build(images) {
        if (!screen.alive()) return
        self.activity.loader(false)
        var clean = cast.filter(function (c) { return !isNoise(c) })
        var known = clean.slice().sort(function (a, b) { return (b.vote_count || 0) - (a.vote_count || 0) })
        backdrop = (known[0] && known[0].backdrop_path) || ''
        if (backdrop) Lampa.Background.change(Lampa.Api.img(backdrop, 'w1280'))

        screen.body.append(hero(stats(cast, seen.isSeen)))

        var now = today()
        var upcoming = clean.filter(function (c) { return !dateOf(c) || dateOf(c) > now }).sort(function (a, b) {
            var da = dateOf(a), db = dateOf(b)
            if (!da) return 1
            if (!db) return -1
            return da < db ? -1 : 1
        })
        row(t('actors_row_upcoming'), upcoming, function (c) {
            return credit(c, dateOf(c) ? formatDate(dateOf(c)) : t('actors_date_tba'))
        })

        var snap = store.snapshots()[personId]
        var fresh = {}
        if (snap && snap.keys && snap.keys.fresh) snap.keys.fresh.forEach(function (k) { fresh[k] = true })
        row(t('actors_row_new'), clean.filter(function (c) { return fresh[creditKey(c)] }).sort(byDateDesc), function (c) {
            return credit(c, t('actors_badge_new'))
        })

        row(t('actors_row_known'), known.slice(0, 20), function (c) { return credit(c) })

        // «Родина» з Wikidata — у фоні; рядок з'явиться, якщо дані є
        var familySlot = $('<div class="actors-row actors-row--loading"><div class="actors-row__head"><div class="actors-row__title"></div></div><div class="actors-row__loading"></div></div>')
        familySlot.find('.actors-row__title').text(t('actors_row_family'))
        familySlot.find('.actors-row__loading').text('…')
        screen.body.append(familySlot)
        loadFamily(familySlot)

        // місце під «Часто знімається з» — заповнюється у фоні, сторінка не чекає
        var costarSlot = $('<div class="actors-row actors-row--loading"><div class="actors-row__head"><div class="actors-row__title"></div></div><div class="actors-row__loading"></div></div>')
        costarSlot.find('.actors-row__title').text(t('actors_row_costars'))
        costarSlot.find('.actors-row__loading').text(t('actors_costar_loading'))
        screen.body.append(costarSlot)
        // для підрахунку — помітні ролі у відомих роботах, що вже вийшли
        var forCostars = known.filter(function (c) {
            return dateOf(c) && dateOf(c) <= today() && (typeof c.order !== 'number' || c.order < 10)
        })
        loadCostars(costarSlot, forCostars)

        var released = clean.filter(function (c) { return dateOf(c) && dateOf(c) <= now })
        row(t('actors_filter_movie'), released.filter(function (c) { return c.media_type !== 'tv' }).sort(byDateDesc), function (c) { return credit(c) }, openFiltered)
        row(t('actors_filter_tv'), released.filter(function (c) { return c.media_type === 'tv' }).sort(byDateDesc), function (c) { return credit(c) }, openFiltered)
        row(t('actors_row_seen'), clean.filter(seen.isSeen).sort(byDateDesc), function (c) { return credit(c) })
        row(t('actors_row_photos'), images || [], photo)

        screen.refresh()
    }

    function fail() {
        if (!screen.alive()) return
        self.activity.loader(false)
        screen.empty(t('actors_nothing'))
        screen.refresh()
    }

    this.create = function () {
        self.activity.loader(true)
        var left = 3, images = []
        var done = function () { if (--left === 0) { if (person) build(images); else fail() } }

        tmdb.person(personId, function (p) {
            person = p
            // біографії мовою інтерфейсу немає — беремо англійську
            // англійська версія: латинське ім'я та біографія, якщо локалізованої немає
            if (tmdbLang().indexOf('en') !== 0) {
                tmdb.get('person/' + personId, { langs: 'en-US' }, function (en) {
                    if (en && en.name) person.name_en = en.name
                    if (en && en.biography && !person.biography) person.biography = en.biography
                    done()
                }, done, 60 * 24)
            } else done()
        }, done)
        tmdb.credits(personId, function (c) { cast = c; done() }, done)
        tmdb.get('person/' + personId + '/images', {}, function (json) {
            images = ((json && json.profiles) || []).slice(0, 20)
            done()
        }, done, 60 * 24)
        store.bus.follow('change', onStore)
        return this.render()
    }

    function onStore() {
        if (buttons.sub && screen.alive()) paintButtons()
    }

    var baseDestroy = this.destroy
    this.destroy = function () {
        store.bus.remove('change', onStore)
        rows.forEach(function (r) { r.destroy() })
        baseDestroy.call(self)
    }

    var baseStart = this.start
    this.start = function () {
        if (backdrop) Lampa.Background.change(Lampa.Api.img(backdrop, 'w1280'))
        baseStart.call(self)
    }
}

// Підміна стандартної сторінки актора (налаштування «Власна сторінка актора»)
export function install() {
    var native = Lampa.Component.get('actor')
    if (!native || native.__actors_wrapper) return
    Lampa.Component.add('actors_native_actor', native)
    var wrapper = function (object) {
        if (Lampa.Storage.field('actors_own_page') === false) return new native(object)
        return new ActorPage(object)
    }
    wrapper.__actors_wrapper = true
    Lampa.Component.add('actor', wrapper)
}

