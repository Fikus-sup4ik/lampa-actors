// «Мої актори» — головний екран плагіна з вкладками:
//   ⭐ Мої   — підписки (сортування, улюблений першим, банер Telegram)
//   🔥 Топ   — популярні актори одразу (тренд дня / тижня / популярні)
//   🔍 Пошук — пошук актора за ім'ям (клавіатура Lampa)
// OK на актора — його сторінка, утримання OK — меню (підписка, улюблений, оцінка…).

import * as store from '../store'
import * as tmdb from '../api/tmdb'
import { t } from '../lang'
import { createScreen, actorTile } from '../ui/screen'
import { openActions } from '../ui/actions'
import * as telegram from '../ui/telegram_modal'

var KEY_SORT = 'actors_sort'
var KEY_TAB = 'actors_hub_tab'
var KEY_PERIOD = 'actors_top_tab'
var KEY_QUERY = 'actors_search_query'
var extraButtons = []

// Додаткові кнопки на вкладці «Мої» (напр. «Спільні фільми»)
export function addToolbarButton(builder) {
    extraButtons.push(builder)
}

export function MyActors(object) {
    var self = this
    var screen = createScreen(this, object)
    var tab = object.tab || Lampa.Storage.get(KEY_TAB, 'mine')
    var tabs = {}
    var timer

    screen.root.addClass('actors-hub')

    // ---------- спільне ----------

    function openPerson(p) {
        Lampa.Router.call('actor', { id: p.id, name: p.name, known_for_department: p.known_for_department || 'Acting' })
    }

    function personTile(p, opts) {
        opts = opts || {}
        var sub = store.get(p.id)
        var el = actorTile(sub || p, opts)
        if (sub) el.append('<div class="actors-badge actors-badge--sub">✓</div>')
        el.on('hover:enter', function () { openPerson(p) })
        el.on('hover:long', function () { openActions(sub || p, { onChange: redraw }) })
        screen.focusable(el)
        return el
    }

    function hint() {
        return $('<div class="actors-hint"></div>').text(t('actors_hub_hint'))
    }

    function chip(title, active, onEnter) {
        var b = $('<div class="actors-chip-btn selector"></div>').text(title).toggleClass('actors-chip-btn--active', !!active)
        b.on('hover:enter', onEnter)
        screen.focusable(b)
        return b
    }

    function setTab(name) {
        tab = name
        Lampa.Storage.set(KEY_TAB, tab)
        for (var k in tabs) tabs[k].toggleClass('actors-tab--active', k === tab)
        redraw()
        if (tab === 'search' && !Lampa.Storage.get(KEY_QUERY, '')) setTimeout(askQuery, 200)
    }

    // ---------- ⭐ Мої ----------

    function banner() {
        if (telegram.linked()) {
            return $('<div class="actors-tg-banner actors-tg-banner--on"></div>').text('✅ ' + t('actors_tg_banner_on'))
        }
        var b = $('<div class="actors-tg-banner selector"><div class="actors-tg-banner__text"></div><div class="actors-tg-banner__btn"></div></div>')
        b.find('.actors-tg-banner__text').text('🔔 ' + t('actors_tg_banner'))
        b.find('.actors-tg-banner__btn').text(t('actors_tg_connect'))
        b.on('hover:enter', function () {
            if (!telegram.available()) return Lampa.Noty.show(t('actors_tg_need_setup'))
            telegram.open(redraw)
        })
        screen.focusable(b)
        return b
    }

    function drawMine() {
        var mode = Lampa.Storage.get(KEY_SORT, 'date')
        screen.body.append(banner())
        var bar = $('<div class="actors-chips"></div>')
        ;['date', 'name', 'new', 'rating'].forEach(function (m) {
            bar.append(chip(t('actors_sort_' + m), m === mode, function () {
                Lampa.Storage.set(KEY_SORT, m)
                redraw()
            }))
        })
        extraButtons.forEach(function (b) {
            var def = b()
            if (def) bar.append(chip(def.title, false, def.onEnter))
        })
        screen.body.append(bar)

        var subs = store.sorted(mode)
        if (!subs.length) {
            var empty = $('<div class="actors-empty-box"></div>')
            empty.append($('<div class="actors-empty"></div>').text(t('actors_empty_hub')))
            empty.append(chip('🔥 ' + t('actors_tab_top'), false, function () { setTab('top') }))
            empty.append(chip('🔍 ' + t('actors_tab_search'), false, function () { setTab('search') }))
            screen.body.append(empty)
            return
        }
        var grid = $('<div class="actors-grid"></div>')
        subs.forEach(function (s) {
            var sub = []
            if (s.rating) sub.push(s.rating + '/10')
            if (s.new_count) sub.push('+' + s.new_count + ' ' + t('actors_new_works'))
            var el = actorTile(s, { sub: sub.join(' · ') })
            el.on('hover:enter', function () { openPerson(s) })
            el.on('hover:long', function () { openActions(s, { onChange: redraw }) })
            screen.focusable(el)
            grid.append(el)
        })
        screen.body.append(grid)
        screen.body.append(hint())
    }

    // ---------- 🔥 Топ ----------

    var topPage = 1
    var shown = 0

    function drawTop() {
        var period = Lampa.Storage.get(KEY_PERIOD, 'week')
        if (period === 'mine') period = 'week'
        var bar = $('<div class="actors-chips"></div>')
        ;['day', 'week', 'popular'].forEach(function (p) {
            bar.append(chip(t('actors_top_' + p), p === period, function () {
                Lampa.Storage.set(KEY_PERIOD, p)
                topPage = 1
                redraw()
            }))
        })
        screen.body.append(bar)
        var grid = $('<div class="actors-grid"></div>')
        var more = null
        screen.body.append(grid)
        screen.body.append(hint())

        function load() {
            self.activity.loader(true)
            tmdb.topPeople(period, topPage, function (data) {
                if (!screen.alive() || tab !== 'top') return
                self.activity.loader(false)
                if (topPage === 1) shown = 0
                data.results.forEach(function (p, i) {
                    var known = (p.known_for || []).slice(0, 2).map(function (w) { return w.title || w.name }).join(', ')
                    var el = personTile(p, { rank: ++shown, sub: known }) // номери без пропусків після фільтра
                    if (i === 0 && topPage > 1) screen.setLast(el)
                    grid.append(el)
                })
                if (more) more.remove()
                more = null
                if (topPage < Math.min(data.total_pages, 25)) {
                    more = chip(t('actors_more'), false, function () {
                        topPage++
                        load()
                    })
                    more.addClass('actors-more')
                    grid.after(more)
                }
                screen.refresh()
            }, function () {
                self.activity.loader(false)
                grid.append($('<div class="actors-empty"></div>').text(t('actors_nothing')))
            })
        }
        load()
    }

    // ---------- 🔍 Пошук ----------

    function askQuery() {
        Lampa.Input.edit({ title: t('actors_search_title'), value: Lampa.Storage.get(KEY_QUERY, ''), free: true, nosave: true }, function (value) {
            Lampa.Controller.toggle('content')
            value = (value || '').trim()
            if (value === Lampa.Storage.get(KEY_QUERY, '')) return
            Lampa.Storage.set(KEY_QUERY, value)
            if (tab === 'search') redraw()
        })
    }

    function drawSearch() {
        var q = Lampa.Storage.get(KEY_QUERY, '')
        var box = $('<div class="actors-search selector"><span class="actors-search__ico">🔍</span><span class="actors-search__text"></span></div>')
        box.find('.actors-search__text').text(q || t('actors_search_placeholder'))
        box.toggleClass('actors-search--empty', !q)
        box.on('hover:enter', askQuery)
        screen.focusable(box)
        screen.body.append(box)
        if (!q) return

        var grid = $('<div class="actors-grid"></div>')
        screen.body.append(grid)
        self.activity.loader(true)
        tmdb.searchPeople(q, function (list) {
            if (!screen.alive() || tab !== 'search') return
            self.activity.loader(false)
            if (!list.length) {
                grid.append($('<div class="actors-empty"></div>').text(t('actors_nothing')))
                return screen.refresh()
            }
            list.forEach(function (p) {
                var known = (p.known_for || []).slice(0, 2).map(function (w) { return w.title || w.name }).join(', ')
                grid.append(personTile(p, { sub: known }))
            })
            screen.body.append(hint())
            screen.refresh()
        }, function () {
            self.activity.loader(false)
            grid.append($('<div class="actors-empty"></div>').text(t('actors_nothing')))
        })
    }

    // ---------- каркас ----------

    function draw() {
        screen.clear()
        if (tab === 'top') drawTop()
        else if (tab === 'search') drawSearch()
        else drawMine()
    }

    function redraw() {
        draw()
        screen.refresh()
    }

    this.create = function () {
        ;[['mine', '⭐ ' + t('actors_tab_mine')], ['top', '🔥 ' + t('actors_tab_top')], ['search', '🔍 ' + t('actors_tab_search')]].forEach(function (d) {
            var b = screen.button(d[1], function () { setTab(d[0]) }, 'actors-tab')
            tabs[d[0]] = b
        })
        for (var k in tabs) tabs[k].toggleClass('actors-tab--active', k === tab)
        draw()
        store.bus.follow('change', onChange)
        if (tab === 'search' && !Lampa.Storage.get(KEY_QUERY, '')) setTimeout(askQuery, 400)
        return this.render()
    }

    function onChange() {
        if (tab !== 'mine') return // у Топі/Пошуку не перемальовуємо під час перегляду
        clearTimeout(timer)
        timer = setTimeout(function () { if (screen.alive()) redraw() }, 150)
    }

    var baseDestroy = this.destroy
    this.destroy = function () {
        clearTimeout(timer)
        store.bus.remove('change', onChange)
        baseDestroy.call(self)
    }
}
