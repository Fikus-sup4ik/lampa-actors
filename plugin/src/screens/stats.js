// Статистика актора: кількість робіт, середній рейтинг, найкращий і найновіший, роки активності.
import * as tmdb from '../api/tmdb'
import * as seen from '../seen'
import { stats } from '../filmography'
import { t } from '../lang'
import { createScreen, workTile } from '../ui/screen'
import { escape } from '../utils'

export function ActorStats(object) {
    var self = this
    var screen = createScreen(this, object)
    var person = object.person

    function stat(label, value) {
        var el = $('<div class="actors-stat selector"><div class="actors-stat__label">' + escape(label) +
            '</div><div class="actors-stat__value">' + escape(value) + '</div></div>')
        screen.focusable(el)
        return el
    }

    function render(cast) {
        if (!screen.alive()) return
        self.activity.loader(false)
        var s = stats(cast, seen.isSeen)
        var box = $('<div class="actors-stats"></div>')
        box.append(stat(t('actors_stats_works'), s.works))
        box.append(stat(t('actors_stats_movies'), s.movies))
        box.append(stat(t('actors_stats_tv'), s.tv))
        box.append(stat(t('actors_stats_avg'), s.avg ? s.avg.toFixed(1) : '—'))
        box.append(stat(t('actors_stats_years'), s.from ? (s.from === s.to ? s.from : s.from + '–' + s.to) : '—'))
        box.append(stat(t('actors_stats_seen'), s.seen + ' / ' + s.works))
        screen.body.append(box)

        var works = $('<div class="actors-grid"></div>')
        if (s.best) {
            screen.body.append('<div class="actors-section-title">' + t('actors_stats_best') + '</div>')
            works.append(screen.focusable(workTile(s.best, { seen: seen.isSeen(s.best), seenText: t('actors_seen') })))
        }
        screen.body.append(works)
        if (s.latest) {
            screen.body.append('<div class="actors-section-title">' + t('actors_stats_latest') + '</div>')
            var latest = $('<div class="actors-grid"></div>')
            latest.append(screen.focusable(workTile(s.latest, { seen: seen.isSeen(s.latest), seenText: t('actors_seen') })))
            screen.body.append(latest)
        }
        screen.refresh()
    }

    this.create = function () {
        self.activity.loader(true)
        screen.button(t('actors_filmography'), function () {
            Lampa.Activity.push({ url: '', title: person.name + ' — ' + t('actors_filmography'), component: 'actors_filmography', person: person, page: 1 })
        })
        tmdb.credits(person.id, render, function () {
            self.activity.loader(false)
            screen.empty(t('actors_nothing'))
        })
        return this.render()
    }
}
