// REST-клієнт до власного сервера. Працює через Lampa.Reguest (jQuery ajax).
import { deviceId } from '../store'

var KEY_SERVER = 'actors_server'
var KEY_TOKEN = 'actors_token'

// Сервер бота @absolute_actor_bot (Cloudflare Worker). Токен бота зберігається лише там —
// у плагіні його немає. Своє значення можна вписати в налаштуваннях (для власного сервера).
export var DEFAULT_SERVER = 'https://lampa-actors.historylampic.workers.dev'

export function base() {
    var s = String(Lampa.Storage.get(KEY_SERVER, '') || '').trim() || DEFAULT_SERVER
    if (s && !/^https?:\/\//i.test(s)) s = 'https://' + s
    return s.replace(/\/+$/, '')
}

export function token() {
    return Lampa.Storage.get(KEY_TOKEN, '') || ''
}

export function setToken(t) {
    Lampa.Storage.set(KEY_TOKEN, t || '')
}

export function configured() {
    return !!base()
}

export function linked() {
    return !!(base() && token())
}

// method: GET | POST | PUT | DELETE
export function request(method, path, body, ok, err) {
    var url = base()
    if (!url) {
        if (err) err({ status: 0, decode_error: 'no server' })
        return
    }
    var net = new Lampa.Reguest()
    var headers = { 'X-Device-Id': deviceId() }
    if (token()) headers.Authorization = 'Bearer ' + token()
    var post = false
    if (body !== null && body !== undefined) {
        post = JSON.stringify(body)
        headers['Content-Type'] = 'application/json'
    }
    net.timeout(15000)
    net.silent(url + path, function (json) {
        if (ok) ok(json)
    }, function (xhr) {
        if (xhr && xhr.status === 401 && token()) {
            setToken('')
            Lampa.Listener.send('actors_unlinked', {})
        }
        if (err) err(xhr || {})
    }, post, { type: method, headers: headers })
}
