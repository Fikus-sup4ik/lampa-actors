// Підключення додаткових функцій (етап d)
import { t } from './lang'
import { addAction } from './ui/actions'
import { addToolbarButton } from './screens/my_actors'
import { addParams } from './settings'
import { TopActors } from './screens/top'
import { ActorStats } from './screens/stats'
import { Filmography } from './screens/filmography'
import { CommonFilms, pickSecond, pickTwo } from './screens/common'
import * as seen from './seen'
import * as mainRows from './main_rows'
import * as backup from './backup'
import { install as installActorPage } from './screens/actor_page'

function personRef(p) {
    return { id: p.id, name: p.name, profile_path: p.profile_path, known_for_department: p.known_for_department }
}

export function init() {
    Lampa.Component.add('actors_top', TopActors)
    Lampa.Component.add('actors_stats', ActorStats)
    Lampa.Component.add('actors_filmography', Filmography)
    Lampa.Component.add('actors_common', CommonFilms)

    addAction(function (p) {
        return {
            title: t('actors_stats'),
            run: function () {
                Lampa.Activity.push({ url: '', title: p.name + ' — ' + t('actors_stats'), component: 'actors_stats', person: personRef(p), page: 1 })
            }
        }
    })
    addAction(function (p) {
        return {
            title: t('actors_filmography'),
            run: function () {
                Lampa.Activity.push({ url: '', title: p.name + ' — ' + t('actors_filmography'), component: 'actors_filmography', person: personRef(p), page: 1 })
            }
        }
    })
    addAction(function (p) {
        return { title: t('actors_common'), submenu: true, run: function () { pickSecond(personRef(p)) } }
    })

    addToolbarButton(function () {
        return { title: t('actors_top'), onEnter: function () { Lampa.Activity.push({ url: '', title: t('actors_top'), component: 'actors_top', page: 1 }) } }
    })
    addToolbarButton(function () {
        return { title: t('actors_common'), onEnter: pickTwo }
    })

    addParams(backup.params)

    seen.init()
    mainRows.init()
    installActorPage()
}
