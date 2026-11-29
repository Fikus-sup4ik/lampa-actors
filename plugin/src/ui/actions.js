// Меню дій над актором (Lampa.Select): підписка, улюблений, оцінка + розширення.

import * as store from '../store'
import { t } from '../lang'

var extra = []

// Додаткові пункти меню (статистика, фільмографія, спільні фільми — етап d)
export function addAction(builder) {
    extra.push(builder)
}

function restore(name) {
    return function () { Lampa.Controller.toggle(name || 'content') }
}

export function notifyToggle(person, subscribed) {
    Lampa.Noty.show(t(subscribed ? 'actors_subscribed' : 'actors_unsubscribed') + ' ' + person.name)
}

export function openRating(person, onDone) {
    var back = Lampa.Controller.enabled().name
    var cur = (store.get(person.id) || {}).rating || 0
    var items = [{ title: t('actors_rate_none'), value: 0, selected: cur === 0 }]
    for (var i = 10; i >= 1; i--) items.push({ title: i + ' / 10', value: i, selected: cur === i })
    Lampa.Select.show({
        title: t('actors_rate') + ': ' + person.name,
        items: items,
        onSelect: function (item) {
            store.setRating(person, item.value)
            restore(back)()
            if (onDone) onDone()
        },
        onBack: restore(back)
    })
}

// opts: { onChange, hideOpen }
export function openActions(person, opts) {
    opts = opts || {}
    var back = Lampa.Controller.enabled().name
    var sub = store.get(person.id)
    var items = []

    if (!opts.hideOpen) {
        items.push({
            title: t('actors_open'),
            run: function () { Lampa.Router.call('actor', { id: person.id, name: person.name, known_for_department: person.known_for_department || 'Acting' }) }
        })
    }

    items.push({
        title: t(sub ? 'actors_unsubscribe' : 'actors_subscribe'),
        run: function () {
            var on = store.toggle(person)
            notifyToggle(person, on)
        }
    })

    items.push({
        title: t(sub && sub.favorite ? 'actors_favorite_unset' : 'actors_favorite_set'),
        run: function () { store.setFavorite(person, !(sub && sub.favorite)) }
    })

    items.push({
        title: t('actors_rate') + (sub && sub.rating ? ': ' + sub.rating + '/10' : ''),
        submenu: true,
        run: function () { openRating(person, opts.onChange) }
    })

    for (var i = 0; i < extra.length; i++) {
        var it = extra[i](person)
        if (it) items.push(it)
    }

    Lampa.Select.show({
        title: person.name,
        items: items,
        onSelect: function (item) {
            restore(back)()
            item.run()
            if (!item.submenu && opts.onChange) opts.onChange()
        },
        onBack: restore(back)
    })
}
