// Топ акторів: тренди дня/тижня, популярні (TMDB) і мій особистий рейтинг.
import * as store from '../store'
import * as tmdb from '../api/tmdb'
import { t } from '../lang'
import { createScreen, actorTile } from '../ui/screen'
import { openActions } from '../ui/actions'

var TABS = ['day', 'week', 'popular', 'mine']
var KEY_TAB = 'actors_top_tab'

export function TopActors(object) {
    var self = this
    var screen = createScreen(this, object)
    var tab = Lampa.Storage.get(KEY_TAB, 'week')
    var page = 1
    var grid = null
    var tabButtons = {}
    var moreBtn = null

    function tile(p, opts) {
        var el = actorTile(p, opts)
        el.on('hover:enter', function () {
            Lampa.Router.call('actor', { id: p.id, name: p.name, known_for_department: p.known_for_department || 'Acting' })
        })
        el.on('hover:long', function () { openActions(p, { onChange: function () { if (tab === 'mine') load() } }) })
        if (store.isSubscribed(p.id)) el.addClass('actors-tile--subscribed')
        screen.focusable(el)
        return el
    }

    function setTab(name) {
        tab = name
        Lampa.Storage.set(KEY_TAB, tab)
        for (var k in tabButtons) tabButtons[k].toggleClass('actors-btn--active', k === tab)
        page = 1
        load()
    }

    function knownFor(p) {
        var k = (p.known_for || []).slice(0, 2).map(function (w) { return w.title || w.name })
        return k.join(', ')
    }

    function load() {
        screen.clear()
        grid = $('<div class="actors-grid"></div>')
        screen.body.append(grid)

        if (tab === 'mine') {
            var mine = store.list().filter(function (s) { return s.rating > 0 })
            mine.sort(function (a, b) { return b.rating - a.rating || (a.name || '').localeCompare(b.name || '') })
            if (!mine.length) return screen.empty(t('actors_rate') + ': ' + t('actors_empty'))
            mine.forEach(function (s, i) {
                var sub = s.rating + '/10'
                if (i === 0) sub = '🏆 ' + t('actors_best') + ' · ' + sub
                grid.append(tile(s, { rank: i + 1, sub: sub }))
            })
            screen.refresh()
            return
        }

        screen.network.clear()
        self.activity.loader(true)
        tmdb.topPeople(tab, page, append, function () {
            self.activity.loader(false)
            screen.empty(t('actors_nothing'))
            screen.refresh()
        })
    }

    function append(data) {
        if (!screen.alive()) return
        self.activity.loader(false)
        var offset = (page - 1) * 20
        data.results.forEach(function (p, i) {
            var el = tile(p, { rank: offset + i + 1, sub: knownFor(p) })
            if (i === 0 && page > 1) screen.setLast(el) // фокус на першу нову плитку
            grid.append(el)
        })
        if (moreBtn) moreBtn.remove()
        moreBtn = null
        if (page < Math.min(data.total_pages, 25)) {
            moreBtn = $('<div class="actors-btn selector actors-more">' + t('actors_more') + '</div>')
            moreBtn.on('hover:enter', function () {
                page++
                moreBtn.remove()
                moreBtn = null
                self.activity.loader(true)
                tmdb.topPeople(tab, page, append, function () { self.activity.loader(false) })
            })
            screen.focusable(moreBtn)
            screen.body.append(moreBtn)
        }
        screen.refresh()
    }

    this.create = function () {
        TABS.forEach(function (name) {
            tabButtons[name] = screen.button(t('actors_top_' + name), function () { setTab(name) })
        })
        setTab(TABS.indexOf(tab) >= 0 ? tab : 'week')
        return this.render()
    }
}
