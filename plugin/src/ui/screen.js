// Базовий екран: скрол + панель кнопок + контролер пульта.
// Повна навігація стрілками/OK/Back через Lampa.Controller і глобальний Navigator.

import { escape } from '../utils'

export function createScreen(component, object) {
    var scroll = new Lampa.Scroll({ mask: true, over: true, step: 250 })
    // висота = екран мінус шапка (layer--wheight), інакше скрол розтягується на весь вміст і не гортається
    scroll.minus()
    var root = $('<div class="actors-screen"></div>')
    var toolbar = $('<div class="actors-toolbar"></div>')
    var body = $('<div class="actors-body"></div>')
    var last = null
    var alive = true

    root.append(toolbar).append(body)
    scroll.append(root)

    // Navigator переходить лише на елементи, що стоять точно над/під поточним.
    // Якщо таких немає (напр. крайня ліва картка під кнопками, зсунутими вправо) — шукаємо
    // найближчий елемент у сусідньому ряду самі. dir: -1 вгору, 1 вниз.
    function jump(dir) {
        var cur = last && document.body.contains(last) ? last : root.find('.selector.focus')[0]
        if (!cur) return false
        var c = cur.getBoundingClientRect()
        var cx = c.left + c.width / 2
        var best = null, bestRow = 0, bestDx = 0
        root.find('.selector').each(function () {
            if (this === cur) return
            var r = this.getBoundingClientRect()
            if (!r.width || !r.height) return
            var dy = dir < 0 ? c.top - r.bottom : r.top - c.bottom
            if (dy < -2) return // не в тому напрямку
            var row = Math.round(dir < 0 ? -r.bottom : r.top)
            var dx = Math.abs(r.left + r.width / 2 - cx)
            if (!best || row < bestRow || (row === bestRow && dx < bestDx)) {
                best = this
                bestRow = row
                bestDx = dx
            }
        })
        if (!best) return false
        Lampa.Controller.collectionFocus(best, scroll.render())
        return true
    }

    var screen = {
        scroll: scroll,
        root: root,
        toolbar: toolbar,
        body: body,
        network: new Lampa.Reguest(),
        alive: function () { return alive },

        // Кнопка панелі інструментів (сортування, фільтри, вкладки)
        button: function (title, onEnter, extraClass) {
            var b = $('<div class="actors-btn selector ' + (extraClass || '') + '">' + escape(title) + '</div>')
            b.on('hover:enter', onEnter)
            screen.focusable(b)
            toolbar.append(b)
            return b
        },

        // Реєструє елемент як фокусований з прокруткою до нього
        focusable: function (el) {
            el.on('hover:focus', function () {
                last = el[0]
                scroll.update(el, true)
            })
            return el
        },

        // наступний refresh() поставить фокус на цей елемент
        setLast: function (el) {
            last = el && el[0] ? el[0] : el
        },

        // фокус не скидаємо: refresh() сам перейде на перший елемент, якщо попередній зник
        clear: function () {
            body.empty()
        },

        empty: function (text) {
            body.empty().append('<div class="actors-empty">' + escape(text) + '</div>')
        },

        // Перезібрати колекцію фокуса (після перерендеру)
        refresh: function () {
            // елемент, на якому був фокус, могли перемалювати — тоді фокус на перший
            if (last && !document.body.contains(last)) last = null
            if (Lampa.Controller.enabled().name === 'content') {
                Lampa.Controller.collectionSet(scroll.render())
                Lampa.Controller.collectionFocus(last || false, scroll.render())
            }
        },

        start: function () {
            Lampa.Controller.add('content', {
                toggle: function () {
                    Lampa.Controller.collectionSet(scroll.render())
                    Lampa.Controller.collectionFocus(last || false, scroll.render())
                },
                left: function () {
                    if (Navigator.canmove('left')) Navigator.move('left')
                    else Lampa.Controller.toggle('menu')
                },
                right: function () { Navigator.move('right') },
                up: function () {
                    if (Navigator.canmove('up')) Navigator.move('up')
                    else if (!jump(-1)) Lampa.Controller.toggle('head')
                },
                down: function () {
                    if (Navigator.canmove('down')) Navigator.move('down')
                    else jump(1)
                },
                back: function () { Lampa.Activity.backward() }
            })
            Lampa.Controller.toggle('content')
        },

        destroy: function () {
            alive = false
            screen.network.clear()
            scroll.destroy()
            root.remove()
        }
    }

    // Контракт Lampa-компонента
    component.render = function () { return scroll.render() }
    component.start = function () { screen.start() }
    component.pause = function () {}
    component.stop = function () {}
    component.destroy = function () { screen.destroy() }

    return screen
}

// Плитка актора
export function actorTile(person, opts) {
    opts = opts || {}
    var img = person.profile_path ? Lampa.Api.img(person.profile_path, 'w276_and_h350_face') : './img/actor.svg'
    var html = $(
        '<div class="actors-tile selector">' +
            '<div class="actors-tile__photo"><img src="./img/img_load.svg" /></div>' +
            '<div class="actors-tile__name">' + (opts.rank ? opts.rank + '. ' : '') + escape(person.name) + '</div>' +
            '<div class="actors-tile__sub">' + escape(opts.sub || '') + '</div>' +
        '</div>'
    )
    if (person.favorite) html.addClass('actors-tile--favorite').append('<div class="actors-badge actors-badge--fav">&#9733;</div>')
    if (person.new_count) html.append('<div class="actors-badge actors-badge--new">+' + person.new_count + '</div>')
    if (opts.subscribed) html.addClass('actors-tile--subscribed')

    var image = html.find('img')
    image.on('load', function () { html.addClass('actors-tile--loaded') })
    image.on('error', function () { image.attr('src', './img/actor.svg') })
    image.attr('src', img)
    return html
}

// Плитка фільму/серіалу
export function workTile(credit, opts) {
    opts = opts || {}
    var title = credit.title || credit.name || ''
    var y = (credit.release_date || credit.first_air_date || '').slice(0, 4)
    var html = $(
        '<div class="actors-work selector">' +
            '<div class="actors-work__poster"><img src="./img/img_load.svg" /></div>' +
            '<div class="actors-work__title">' + escape(title) + '</div>' +
            '<div class="actors-work__meta">' + escape([y, opts.role || credit.character || ''].filter(Boolean).join(' · ')) + '</div>' +
        '</div>'
    )
    if (credit.vote_average) html.append('<div class="actors-badge actors-badge--vote">' + (Math.round(credit.vote_average * 10) / 10) + '</div>')
    if (opts.seen) html.addClass('actors-work--seen').append('<div class="actors-badge actors-badge--seen">&#10003; ' + escape(opts.seenText || '') + '</div>')
    if (opts.label) html.append('<div class="actors-badge actors-badge--label">' + escape(opts.label) + '</div>')

    var image = html.find('img')
    image.on('error', function () { image.attr('src', './img/img_broken.svg') })
    image.attr('src', credit.poster_path ? Lampa.Api.img(credit.poster_path, 'w300') : './img/img_broken.svg')

    html.on('hover:enter', function () {
        Lampa.Router.call('full', {
            id: credit.id,
            name: credit.name,
            original_name: credit.original_name || (credit.media_type === 'tv' ? (credit.name || ' ') : undefined),
            title: credit.title,
            original_title: credit.original_title,
            poster_path: credit.poster_path,
            source: 'tmdb'
        })
    })
    return html
}
