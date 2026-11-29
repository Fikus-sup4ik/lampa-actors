// «Ви вже бачили»: роботи, що є в історії або закладках Lampa (Lampa.Favorite).
import { t } from './lang'

var TYPES = ['history', 'book', 'like', 'wath', 'viewed', 'look']
var cache = null
var cacheTime = 0

function mediaOf(card) {
    if (card.media_type === 'tv' || card.media_type === 'movie') return card.media_type
    return card.original_name || card.first_air_date || card.number_of_seasons ? 'tv' : 'movie'
}

export function key(card) {
    return mediaOf(card) + ':' + card.id
}

export function set() {
    var now = new Date().getTime()
    if (cache && now - cacheTime < 30000) return cache
    cache = {}
    for (var i = 0; i < TYPES.length; i++) {
        var list = []
        try { list = Lampa.Favorite.get({ type: TYPES[i] }) || [] } catch (e) {}
        for (var j = 0; j < list.length; j++) if (list[j] && list[j].id) cache[key(list[j])] = TYPES[i]
    }
    cacheTime = now
    return cache
}

export function isSeen(card) {
    return !!set()[key(card)]
}

function badge(render, data) {
    if (!render || !data) return
    var el = render.jquery ? render : $(render)
    var has = el.find('.actors-seen-badge')
    if (!isSeen(data)) {
        has.remove() // прибрали з історії/закладок
        return
    }
    if (has.length) return
    var view = el.find('.card__view')
    ;(view.length ? view : el).append('<div class="actors-seen-badge">&#10003; ' + t('actors_seen') + '</div>')
}

// Позначки на картках нативної сторінки актора.
// Рядки фільмографії там створюються без модуля Event (подій 'line' немає), тому
// стежимо за DOM: кожна картка Lampa має element.card_data (interaction/card/module/card.js).
var observers = []

function scan(root) {
    var cards = root.querySelectorAll ? root.querySelectorAll('.card') : []
    for (var i = 0; i < cards.length; i++) {
        if (cards[i].card_data) badge(cards[i], cards[i].card_data)
    }
}

function observe(object) {
    if (!object || !object.activity || !window.MutationObserver) return
    var root = object.activity.render()[0]
    if (!root || root.__actors_seen) return
    root.__actors_seen = true
    scan(root)
    var timer = null
    var mo = new MutationObserver(function () {
        clearTimeout(timer)
        timer = setTimeout(function () { scan(root) }, 150)
    })
    mo.observe(root, { childList: true, subtree: true })
    observers.push({ object: object, mo: mo, root: root })
}

function release(object) {
    observers = observers.filter(function (o) {
        if (o.object !== object) return true
        o.mo.disconnect()
        return false
    })
}

export function init() {
    var onFavorite = function () {
        cache = null
        for (var i = 0; i < observers.length; i++) scan(observers[i].root)
    }
    // Lampa 3.x: зміни закладок/історії приходять як Listener 'state:changed' (target 'favorite'),
    // так само їх слухає interaction/card/module/favorite.js
    Lampa.Listener.follow('state:changed', function (e) {
        if (e && (e.target === 'favorite' || e.target === 'timeline')) onFavorite()
    })
    if (Lampa.Favorite.listener) {
        Lampa.Favorite.listener.follow('add', onFavorite)
        Lampa.Favorite.listener.follow('remove', onFavorite)
    }
    Lampa.Listener.follow('activity', function (e) {
        if (e.component !== 'actor' && e.component !== 'actors_native_actor') return
        if (e.type === 'start') observe(e.object)
        if (e.type === 'destroy') release(e.object)
    })
}
