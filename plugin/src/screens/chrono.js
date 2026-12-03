// Фільми й серіали по роках: рядок на кожен рік (новіші вгорі) з віком актора в той рік.
import * as tmdb from '../api/tmdb'
import * as seen from '../seen'
import { isNoise } from '../filmography'
import { t } from '../lang'
import { createScreen, workTile } from '../ui/screen'

var ROW_LIMIT = 40

function dateOf(c) {
    return c.release_date || c.first_air_date || ''
}

// Групування (чиста функція): [{ year, items }] — роки за спаданням; без дати чи майбутні — у групі 'soon'.
// birthYear: у серіалів TMDB дає рік старту всього серіалу, а не ролі — гостьова роль у шоу 1972 року
// у актора 1968 р.н. потрапила б у «вік 4». Такі неможливі роки (до 8 років) пропускаємо.
export function groupByYear(cast, type, now, birthYear) {
    var groups = {}, soon = []
    cast.forEach(function (c) {
        if (isNoise(c)) return
        if (type === 'movie' && c.media_type === 'tv') return
        if (type === 'tv' && c.media_type !== 'tv') return
        var d = dateOf(c)
        if (!d || d > now) return soon.push(c)
        var y = d.slice(0, 4)
        if (c.media_type === 'tv' && birthYear && parseInt(y, 10) < birthYear + 8) return
        ;(groups[y] = groups[y] || []).push(c)
    })
    var out = Object.keys(groups).sort().reverse().map(function (y) {
        return {
            year: y,
            items: groups[y].sort(function (a, b) { return dateOf(a) < dateOf(b) ? 1 : dateOf(a) > dateOf(b) ? -1 : 0 })
        }
    })
    if (soon.length) {
        soon.sort(function (a, b) {
            var da = dateOf(a), db = dateOf(b)
            if (!da) return 1
            if (!db) return -1
            return da < db ? -1 : 1
        })
        out.unshift({ year: 'soon', items: soon })
    }
    return out
}

export function ageInYear(birthday, year) {
    if (!birthday) return 0
    var a = parseInt(year, 10) - parseInt(birthday.slice(0, 4), 10)
    return a >= 0 && a < 120 ? a : 0
}

export function Chrono(object) {
    var self = this
    var screen = createScreen(this, object)
    var person = object.person || {}
    var cast = []
    var type = 'all'
    var rows = []
    var typeBtn, yearBtn
    var year = object.year ? String(object.year) : '' // '' — усі роки

    function typeLabel() {
        typeBtn.text(t('actors_filter_type') + ': ' + t('actors_filter_' + type))
    }

    function yearLabel() {
        yearBtn.text(t('actors_chrono_year') + ': ' + (year === 'soon' ? t('actors_chrono_soon') : year || t('actors_chrono_all_years')))
    }

    function now() {
        return new Date().toISOString().slice(0, 10)
    }

    function birthYear() {
        return person.birthday ? parseInt(person.birthday.slice(0, 4), 10) : 0
    }

    function ageText(y) {
        var a = person.deathday && y > person.deathday.slice(0, 4) ? 0 : ageInYear(person.birthday, y)
        return a ? t('actors_chrono_age') + ' ' + a : ''
    }

    // список років із кількістю робіт — OK показує тільки вибраний рік
    function pickYear() {
        var back = Lampa.Controller.enabled().name
        var groups = groupByYear(cast, type, now(), birthYear())
        var items = [{ title: t('actors_chrono_all_years'), value: '', selected: !year }]
        groups.forEach(function (g) {
            items.push({
                title: g.year === 'soon' ? '🔜 ' + t('actors_chrono_soon') : g.year,
                subtitle: [g.items.length + ' ' + t('actors_chip_works'), g.year === 'soon' ? '' : ageText(g.year)].filter(Boolean).join(' · '),
                value: g.year,
                selected: g.year === year
            })
        })
        Lampa.Select.show({
            title: t('actors_chrono_year'),
            items: items,
            onSelect: function (it) {
                year = it.value
                yearLabel()
                Lampa.Controller.toggle(back)
                draw()
            },
            onBack: function () { Lampa.Controller.toggle(back) }
        })
    }

    function row(title, sub, items) {
        var wrap = $('<div class="actors-row"><div class="actors-row__head"><div class="actors-row__title"></div><div class="actors-row__count"></div></div></div>')
        wrap.find('.actors-row__title').text(title)
        wrap.find('.actors-row__count').text(sub)
        var hs = new Lampa.Scroll({ horizontal: true, step: 300 })
        rows.push(hs)
        var line = $('<div class="actors-row__line"></div>')
        items.slice(0, ROW_LIMIT).forEach(function (c) {
            var el = workTile(c, { seen: seen.isSeen(c), seenText: t('actors_seen') })
            el.on('hover:focus', function () {
                screen.setLast(el)
                hs.update(el, false)
                screen.scroll.update(wrap, true)
            })
            line.append(el)
        })
        hs.append(line)
        wrap.append(hs.render())
        screen.body.append(wrap)
    }

    function draw() {
        rows.forEach(function (r) { r.destroy() })
        rows = []
        screen.clear()
        var all = groupByYear(cast, type, now(), birthYear())
        var lastYear = all.length ? all[all.length - 1].year : ''
        var groups = year ? all.filter(function (g) { return g.year === year }) : all
        if (!groups.length) screen.empty(t('actors_nothing'))
        groups.forEach(function (g) {
            if (g.year === 'soon') return row('🔜 ' + t('actors_chrono_soon'), g.items.length, g.items)
            var a = ageText(g.year)
            var title = g.year + (a ? '  ·  ' + a : '') + (g.year === lastYear && lastYear !== 'soon' ? '  ·  ' + t('actors_debut') : '')
            row(title, g.items.length, g.items)
        })
        screen.refresh()
    }

    typeBtn = screen.button('', function () {
        var back = Lampa.Controller.enabled().name
        Lampa.Select.show({
            title: t('actors_filter_type'),
            items: ['all', 'movie', 'tv'].map(function (k) { return { title: t('actors_filter_' + k), value: k, selected: k === type } }),
            onSelect: function (it) {
                type = it.value
                typeLabel()
                // рік міг зникнути після зміни типу — тоді показуємо всі
                if (year && !groupByYear(cast, type, now(), birthYear()).some(function (g) { return g.year === year })) {
                    year = ''
                    yearLabel()
                }
                Lampa.Controller.toggle(back)
                draw()
            },
            onBack: function () { Lampa.Controller.toggle(back) }
        })
    })
    typeLabel()
    yearBtn = screen.button('', pickYear)
    yearLabel()

    this.create = function () {
        self.activity.loader(true)
        tmdb.credits(person.id, function (c) {
            if (!screen.alive()) return
            self.activity.loader(false)
            cast = c
            draw()
        }, function () {
            if (!screen.alive()) return
            self.activity.loader(false)
            screen.empty(t('actors_nothing'))
            screen.refresh()
        })
        return this.render()
    }

    var baseDestroy = this.destroy
    this.destroy = function () {
        rows.forEach(function (r) { r.destroy() })
        baseDestroy.call(self)
    }
}
