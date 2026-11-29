// Список акторів у картці фільму (src/components/full/persons.js).
// Подія 'full' type='start' приходить ДО побудови рядків, тож ми додаємо в
// e.data.persons.cast[i].params.emit власні обробники. Utils.extendItemsParams
// не перезаписує наявні ключі, а модуль Callback у Person викликає onLong.
//  • утримання OK на акторі → меню дій (підписка, улюблений, оцінка…)
//  • бейдж-дзвіночок на підписаних акторах

import * as store from '../store'
import { openActions } from '../ui/actions'

function mark(el, id) {
    var sub = store.get(id)
    el.toggleClass('actors-person--subscribed', !!sub)
    el.toggleClass('actors-person--favorite', !!(sub && sub.favorite))
}

function decorate(list) {
    if (!list || !list.length) return
    for (var i = 0; i < list.length; i++) {
        (function (item) {
            if (!item || !item.id) return
            item.params = item.params || {}
            item.params.emit = item.params.emit || {}
            if (item.params.emit.__actors) return
            item.params.emit.__actors = true

            var el = null
            var onChange = function () { if (el) mark(el, item.id) }

            item.params.emit.onCreate = function () {
                el = $(this.html)
                el.append('<div class="actors-person__bell">&#128276;</div>')
                mark(el, item.id)
                store.bus.follow('change', onChange)
            }
            item.params.emit.onLong = function () {
                openActions({ id: item.id, name: item.name, profile_path: item.profile_path, known_for_department: item.known_for_department })
            }
            item.params.emit.onDestroy = function () {
                store.bus.remove('change', onChange)
            }
        })(list[i])
    }
}

export function init() {
    Lampa.Listener.follow('full', function (e) {
        if (e.type !== 'start' || !e.data || !e.data.persons) return
        decorate(e.data.persons.cast)
        if (e.data.persons.crew) decorate(e.data.persons.crew.filter(function (m) { return m.job === 'Director' }))
    })
}
