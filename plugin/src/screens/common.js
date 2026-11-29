// Спільні фільми двох акторів.
import * as store from '../store'
import * as tmdb from '../api/tmdb'
import * as seen from '../seen'
import { common } from '../filmography'
import { t } from '../lang'
import { createScreen, workTile } from '../ui/screen'

export function CommonFilms(object) {
    var self = this
    var screen = createScreen(this, object)
    var a = object.a, b = object.b

    this.create = function () {
        self.activity.loader(true)
        var castA = null, castB = null, failed = false
        function done() {
            if (!screen.alive() || failed || !castA || !castB) return
            self.activity.loader(false)
            var list = common(castA, castB)
            if (!list.length) return screen.empty(t('actors_common_none'))
            var grid = $('<div class="actors-grid"></div>')
            list.forEach(function (x) {
                var role = [x.roleA, x.roleB].filter(Boolean).join(' / ')
                grid.append(screen.focusable(workTile(x.credit, { role: role, seen: seen.isSeen(x.credit), seenText: t('actors_seen') })))
            })
            screen.body.append(grid)
            screen.refresh()
        }
        function fail() {
            if (failed) return
            failed = true
            self.activity.loader(false)
            screen.empty(t('actors_nothing'))
        }
        tmdb.credits(a.id, function (c) { castA = c; done() }, fail)
        tmdb.credits(b.id, function (c) { castB = c; done() }, fail)
        return this.render()
    }
}

function push(a, b) {
    Lampa.Activity.push({
        url: '',
        title: a.name + ' + ' + b.name,
        component: 'actors_common',
        a: { id: a.id, name: a.name },
        b: { id: b.id, name: b.name },
        page: 1
    })
}

// Вибір другого актора з підписок (першого вже знаємо)
export function pickSecond(first) {
    var back = Lampa.Controller.enabled().name
    var others = store.sorted('name').filter(function (s) { return s.id != first.id })
    if (!others.length) return Lampa.Noty.show(t('actors_common_need_two'))
    Lampa.Select.show({
        title: t('actors_common_pick') + ' (' + first.name + ')',
        items: others.map(function (s) { return { title: s.name, person: s } }),
        onSelect: function (it) {
            Lampa.Controller.toggle(back)
            push(first, it.person)
        },
        onBack: function () { Lampa.Controller.toggle(back) }
    })
}

// Вибір обох акторів з підписок
export function pickTwo() {
    var back = Lampa.Controller.enabled().name
    var subs = store.sorted('name')
    if (subs.length < 2) return Lampa.Noty.show(t('actors_common_need_two'))
    Lampa.Select.show({
        title: t('actors_common'),
        items: subs.map(function (s) { return { title: s.name, person: s } }),
        onSelect: function (it) {
            Lampa.Controller.toggle(back)
            setTimeout(function () { pickSecond(it.person) }, 50)
        },
        onBack: function () { Lampa.Controller.toggle(back) }
    })
}
