// Кнопки «Підписатися/Відписатися» і «Дії» на сторінці актора.
// Сторінка актора (src/components/person.js) будує перший рядок з модулем Event,
// тому Lampa.Listener отримує подію 'line'; у e.line.person — екземпляр Person,
// його html містить .person-start__bottom з нативними кнопками.

import * as store from '../store'
import { t } from '../lang'
import { openActions, notifyToggle } from '../ui/actions'

var BELL = '<svg width="25" height="30" viewBox="0 0 25 30" fill="none" xmlns="http://www.w3.org/2000/svg">' +
    '<path d="M6.01892 24C6.27423 27.3562 9.07836 30 12.5 30C15.9216 30 18.7257 27.3562 18.981 24H15.9645C15.7219 25.6961 14.2632 27 12.5 27C10.7367 27 9.27804 25.6961 9.03542 24H6.01892Z" fill="currentColor"/>' +
    '<path class="actors-bell-fill" d="M3.81972 14.5957V10.2679C3.81972 5.41336 7.7181 1.5 12.5 1.5C17.2819 1.5 21.1803 5.41336 21.1803 10.2679V14.5957C21.1803 15.8462 21.5399 17.0709 22.2168 18.1213L23.0727 19.4494C24.2077 21.2106 22.9392 23.5 20.9098 23.5H4.09021C2.06084 23.5 0.792282 21.2106 1.9273 19.4494L2.78317 18.1213C3.46012 17.0709 3.81972 15.8462 3.81972 14.5957Z" stroke="currentColor" stroke-width="2.5" fill="transparent"/>' +
    '</svg>'

var DOTS = '<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><circle cx="5" cy="12" r="2.4"/><circle cx="12" cy="12" r="2.4"/><circle cx="19" cy="12" r="2.4"/></svg>'

function personData(p) {
    return { id: p.id, name: p.name, profile_path: p.profile_path, known_for_department: p.known_for_department }
}

function paint(button, id) {
    var sub = store.get(id)
    button.find('span').text(t(sub ? 'actors_unsubscribe' : 'actors_subscribe'))
    button.find('.actors-bell-fill').attr('fill', sub ? 'currentColor' : 'transparent')
    button.toggleClass('actors-sub--active', !!sub)
}

function inject(line) {
    var personInstance = line.person
    if (!personInstance || !personInstance.data || !personInstance.render) return
    var root = personInstance.render()
    var bottom = root.find('.person-start__bottom')
    if (!bottom.length || bottom.find('.button--actors-sub').length) return

    var person = personData(personInstance.data)

    var sub = $('<div class="full-start__button selector button--actors-sub">' + BELL + '<span></span></div>')
    var more = $('<div class="full-start__button selector button--actors-more">' + DOTS + '<span>' + t('actors_actions') + '</span></div>')

    paint(sub, person.id)

    sub.on('hover:enter', function () {
        var on = store.toggle(person)
        paint(sub, person.id)
        notifyToggle(person, on)
    })
    sub.on('hover:long', function () {
        openActions(person, { hideOpen: true, onChange: function () { paint(sub, person.id) } })
    })
    more.on('hover:enter', function () {
        openActions(person, { hideOpen: true, onChange: function () { paint(sub, person.id) } })
    })

    // Рядок (items/line/base.js) повертає фокус на line.last — оновлюємо його,
    // щоб після закриття меню фокус лишався на нашій кнопці
    sub.add(more).on('hover:focus hover:enter hover:hover', function (e) {
        line.last = e.target
    })

    // вставляємо перед нативною CUB-кнопкою (якщо вона є), інакше в кінець
    var native = bottom.find('.button--subscribe')
    if (native.length && Lampa.Storage.field('actors_hide_cub')) native.addClass('hide')
    if (native.length) native.before(sub)
    else bottom.append(sub)
    sub.after(more)

    // оновлюємо при зміні підписки з інших місць (бот, синхронізація)
    var onChange = function () { paint(sub, person.id) }
    store.bus.follow('change', onChange)
    root.on('remove', function () { store.bus.remove('change', onChange) })
    personInstance.__actors_unfollow = function () { store.bus.remove('change', onChange) }
}

export function init() {
    Lampa.Listener.follow('line', function (e) {
        if (!e.line || !e.line.person) return
        if (e.type === 'append' || e.type === 'visible' || e.type === 'toggle') inject(e.line)
        if (e.type === 'destroy' && e.line.person.__actors_unfollow) e.line.person.__actors_unfollow()
    })
}
