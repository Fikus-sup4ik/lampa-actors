// Фільмографія з фільтрами: тип, роки, мінімальний рейтинг, тільки головні ролі.
import * as tmdb from '../api/tmdb'
import * as seen from '../seen'
import { applyFilter, yearRange } from '../filmography'
import { t } from '../lang'
import { createScreen, workTile } from '../ui/screen'

var KEY = 'actors_film_filter'

function defaults() {
    var f = Lampa.Storage.get(KEY, '{}')
    return {
        type: f.type || 'all',
        from: 0, // роки — для кожного актора свої, не зберігаємо
        to: 0,
        minRating: f.minRating || 0,
        lead: !!f.lead
    }
}

export function Filmography(object) {
    var self = this
    var screen = createScreen(this, object)
    var person = object.person
    var cast = []
    var filter = defaults()
    var buttons = {}

    function save() {
        Lampa.Storage.set(KEY, { type: filter.type, minRating: filter.minRating, lead: filter.lead })
    }

    function labels() {
        buttons.type.text(t('actors_filter_type') + ': ' + t('actors_filter_' + filter.type))
        buttons.years.text(t('actors_filter_years') + ': ' + (filter.from || filter.to ? (filter.from || '…') + '–' + (filter.to || '…') : t('actors_filter_any')))
        buttons.rating.text(t('actors_filter_rating') + ': ' + (filter.minRating ? filter.minRating + '+' : t('actors_filter_any')))
        buttons.lead.text(t('actors_filter_lead') + ': ' + t(filter.lead ? 'actors_filter_yes' : 'actors_filter_no'))
    }

    function select(title, items, onPick) {
        Lampa.Select.show({
            title: title,
            items: items,
            onSelect: function (it) {
                Lampa.Controller.toggle('content')
                onPick(it)
                save()
                labels()
                draw()
            },
            onBack: function () { Lampa.Controller.toggle('content') }
        })
    }

    function pickYears() {
        var r = yearRange(cast)
        if (!r.min) return
        var items = [{ title: t('actors_filter_any'), from: 0, to: 0, selected: !filter.from && !filter.to }]
        // десятиліття + останні 5 років
        var now = new Date().getFullYear()
        items.push({ title: (now - 4) + '–' + (now + 5), from: now - 4, to: now + 5 })
        for (var d = Math.floor(r.max / 10) * 10; d >= Math.floor(r.min / 10) * 10; d -= 10) {
            items.push({ title: d + '–' + (d + 9), from: d, to: d + 9, selected: filter.from === d && filter.to === d + 9 })
        }
        select(t('actors_filter_years'), items, function (it) {
            filter.from = it.from
            filter.to = it.to
        })
    }

    function draw() {
        screen.body.empty()
        var list = applyFilter(cast, filter)
        if (!list.length) return screen.empty(t('actors_nothing')) || screen.refresh()
        var grid = $('<div class="actors-grid"></div>')
        list.forEach(function (c) {
            var isSeen = seen.isSeen(c)
            grid.append(screen.focusable(workTile(c, { seen: isSeen, seenText: t('actors_seen') })))
        })
        screen.body.append(grid)
        screen.refresh()
    }

    this.create = function () {
        buttons.type = screen.button('', function () {
            select(t('actors_filter_type'), ['all', 'movie', 'tv'].map(function (v) {
                return { title: t('actors_filter_' + v), value: v, selected: filter.type === v }
            }), function (it) { filter.type = it.value })
        })
        buttons.years = screen.button('', pickYears)
        buttons.rating = screen.button('', function () {
            select(t('actors_filter_rating'), [0, 5, 6, 7, 7.5, 8].map(function (v) {
                return { title: v ? v + '+' : t('actors_filter_any'), value: v, selected: filter.minRating === v }
            }), function (it) { filter.minRating = it.value })
        })
        buttons.lead = screen.button('', function () {
            filter.lead = !filter.lead
            save()
            labels()
            draw()
        })
        labels()

        self.activity.loader(true)
        tmdb.credits(person.id, function (data) {
            if (!screen.alive()) return
            self.activity.loader(false)
            cast = data
            draw()
        }, function () {
            self.activity.loader(false)
            screen.empty(t('actors_nothing'))
        })
        return this.render()
    }
}
