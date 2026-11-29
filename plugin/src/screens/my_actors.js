// Розділ «Мої актори»: сітка підписок, сортування (ім'я / дата / нові роботи / оцінка).
// Улюблений актор завжди перший і з бейджем ★.

import * as store from '../store'
import { t } from '../lang'
import { createScreen, actorTile } from '../ui/screen'
import { openActions } from '../ui/actions'

var KEY_SORT = 'actors_sort'
var extraButtons = []

// Додаткові кнопки панелі (етап d: «Топ», «Спільні фільми»)
export function addToolbarButton(builder) {
    extraButtons.push(builder)
}

function sortTitle(mode) {
    return t('actors_sort') + ': ' + t('actors_sort_' + mode)
}

export function MyActors(object) {
    var self = this
    var screen = createScreen(this, object)
    var mode = Lampa.Storage.get(KEY_SORT, 'date')
    var grid

    function draw() {
        screen.clear()
        var subs = store.sorted(mode)
        if (!subs.length) {
            screen.empty(t('actors_empty'))
            return
        }
        grid = $('<div class="actors-grid"></div>')
        subs.forEach(function (s) {
            var sub = []
            if (s.rating) sub.push(s.rating + '/10')
            if (s.new_count) sub.push('+' + s.new_count + ' ' + t('actors_new_works'))
            var tile = actorTile(s, { sub: sub.join(' · ') })
            tile.on('hover:enter', function () {
                Lampa.Router.call('actor', { id: s.id, name: s.name, known_for_department: s.known_for_department })
            })
            tile.on('hover:long', function () {
                openActions(s, { onChange: redraw })
            })
            screen.focusable(tile)
            grid.append(tile)
        })
        screen.body.append(grid)
    }

    function redraw() {
        draw()
        screen.refresh()
    }

    var sortBtn

    this.create = function () {
        sortBtn = screen.button(sortTitle(mode), function () {
            var modes = ['date', 'name', 'new', 'rating']
            Lampa.Select.show({
                title: t('actors_sort'),
                items: modes.map(function (m) { return { title: t('actors_sort_' + m), value: m, selected: m === mode } }),
                onSelect: function (item) {
                    mode = item.value
                    Lampa.Storage.set(KEY_SORT, mode)
                    sortBtn.text(sortTitle(mode))
                    Lampa.Controller.toggle('content')
                    redraw()
                },
                onBack: function () { Lampa.Controller.toggle('content') }
            })
        })
        extraButtons.forEach(function (b) {
            var def = b()
            if (def) screen.button(def.title, def.onEnter)
        })
        draw()
        store.bus.follow('change', onChange)
        return this.render()
    }

    var timer
    function onChange() {
        clearTimeout(timer)
        timer = setTimeout(function () { if (screen.alive()) redraw() }, 100)
    }

    var baseDestroy = this.destroy
    this.destroy = function () {
        clearTimeout(timer)
        store.bus.remove('change', onChange)
        baseDestroy.call(self)
    }
}
