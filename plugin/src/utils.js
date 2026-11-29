// Дрібні ES5-безпечні утиліти (без Object.assign, Array.find тощо)

export function now() {
    return new Date().getTime()
}

export function uuid() {
    var d = now()
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
        var r = (d + Math.random() * 16) % 16 | 0
        d = Math.floor(d / 16)
        return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16)
    })
}

export function extend(target) {
    for (var i = 1; i < arguments.length; i++) {
        var src = arguments[i]
        if (!src) continue
        for (var k in src) if (Object.prototype.hasOwnProperty.call(src, k)) target[k] = src[k]
    }
    return target
}

export function find(arr, fn) {
    for (var i = 0; i < arr.length; i++) if (fn(arr[i], i)) return arr[i]
    return null
}

export function escape(str) {
    return String(str == null ? '' : str)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;')
}

export function profileImg(path, size) {
    return path ? Lampa.Api.img(path, size || 'w276_and_h350_face') : './img/actor.svg'
}

export function posterImg(path, size) {
    return path ? Lampa.Api.img(path, size || 'w300') : './img/img_broken.svg'
}

export function year(credit) {
    var d = credit.release_date || credit.first_air_date || ''
    return d ? parseInt(d.slice(0, 4), 10) || 0 : 0
}

export function creditKey(credit) {
    return (credit.media_type || (credit.first_air_date || credit.name ? 'tv' : 'movie')) + ':' + credit.id
}

export function isArray(a) {
    return Object.prototype.toString.call(a) === '[object Array]'
}
