/*
 * Lampa — тема оформления (премиальный Smart TV дизайн).
 *
 * Плагин только меняет внешний вид и добавляет элементы поверх существующей
 * архитектуры Lampa 3.x. Он ничего не заменяет:
 *   - навигация вызывает обработчики оригинального бокового меню;
 *   - баннер подключается к компонентам main/category через их события (Emit.use);
 *   - карточки дополняются через модуль Ratting класса Card (Lampa.Maker.map);
 *   - страница фильма — оригинальный компонент full, плагин добавляет одну кнопку;
 *   - плеер не трогается (только CSS-оформление панели).
 *
 * Код написан на ES5 (старые браузеры телевизоров), сборка — theme/build.mjs.
 */
(function () {
    'use strict';

    var VERSION = '1.0.0';
    var CSS = '/*__LP_CSS__*/';

    if (window.lampa_theme_ready) return;
    window.lampa_theme_ready = true;

    /* ------------------------------------------------------------------ */
    /* Язык                                                               */
    /* ------------------------------------------------------------------ */

    var LANG = {
        lp_settings_title: { ru: 'Оформление', uk: 'Оформлення', en: 'Appearance', be: 'Афармленне' },
        lp_enabled: { ru: 'Новый дизайн', uk: 'Новий дизайн', en: 'New design', be: 'Новы дызайн' },
        lp_enabled_descr: { ru: 'Графитовая тема, крупные постеры, стеклянная панель', uk: 'Графітова тема, великі постери, скляна панель', en: 'Graphite theme, large posters, glass bar', be: 'Графітавая тэма, буйныя постэры, шкляная панэль' },
        lp_nav: { ru: 'Верхняя навигация', uk: 'Верхня навігація', en: 'Top navigation', be: 'Верхняя навігацыя' },
        lp_nav_descr: { ru: 'Главная, Фильмы, Сериалы, Мультфильмы в верхней панели. Боковое меню остаётся доступным кнопкой «влево»', uk: 'Головна, Фільми, Серіали, Мультфільми у верхній панелі. Бічне меню доступне кнопкою «вліво»', en: 'Home, Movies, Series, Cartoons in the top bar. The side menu stays available with the Left key', be: 'Галоўная, Фільмы, Серыялы, Мультфільмы ў верхняй панэлі' },
        lp_hero: { ru: 'Баннер на главной', uk: 'Банер на головній', en: 'Banner on home', be: 'Банер на галоўнай' },
        lp_hero_descr: { ru: 'Большой кинематографический баннер над подборками. Применяется при следующем открытии раздела', uk: 'Великий кінематографічний банер над добірками. Застосовується при наступному відкритті розділу', en: 'Large cinematic banner above the rows. Applies the next time a section is opened', be: 'Вялікі банер над падборкамі' },
        lp_hero_interval: { ru: 'Смена баннера', uk: 'Зміна банера', en: 'Banner interval', be: 'Змена банера' },
        lp_card_size: { ru: 'Размер постеров', uk: 'Розмір постерів', en: 'Poster size', be: 'Памер постэраў' },
        lp_card_compact: { ru: 'Компактный', uk: 'Компактний', en: 'Compact', be: 'Кампактны' },
        lp_card_standard: { ru: 'Стандартный', uk: 'Стандартний', en: 'Standard', be: 'Стандартны' },
        lp_card_large: { ru: 'Крупный', uk: 'Великий', en: 'Large', be: 'Буйны' },
        lp_glass: { ru: 'Эффект стекла', uk: 'Ефект скла', en: 'Glass effect', be: 'Эфект шкла' },
        lp_glass_descr: { ru: 'Размытие под панелями. На слабых телевизорах отключите для плавности', uk: 'Розмиття під панелями. На слабких ТВ вимкніть для плавності', en: 'Blur under panels. Turn off on slow TVs for smoother scrolling', be: 'Размыццё пад панэлямі' },
        lp_sec: { ru: 'сек', uk: 'с', en: 's', be: 'с' },
        lp_more: { ru: 'Подробнее', uk: 'Детальніше', en: 'Details', be: 'Падрабязней' },
        lp_movie: { ru: 'Фильм', uk: 'Фільм', en: 'Movie', be: 'Фільм' },
        lp_series: { ru: 'Сериал', uk: 'Серіал', en: 'Series', be: 'Серыял' },
        lp_d_original: { ru: 'Оригинальное название', uk: 'Оригінальна назва', en: 'Original title', be: 'Арыгінальная назва' },
        lp_d_year: { ru: 'Год выпуска', uk: 'Рік випуску', en: 'Year', be: 'Год выпуску' },
        lp_d_genres: { ru: 'Жанры', uk: 'Жанри', en: 'Genres', be: 'Жанры' },
        lp_d_country: { ru: 'Страна', uk: 'Країна', en: 'Country', be: 'Краіна' },
        lp_d_runtime: { ru: 'Длительность', uk: 'Тривалість', en: 'Runtime', be: 'Працягласць' },
        lp_d_min: { ru: 'мин', uk: 'хв', en: 'min', be: 'хв' },
        lp_d_seasons: { ru: 'Сезоны / серии', uk: 'Сезони / серії', en: 'Seasons / episodes', be: 'Сезоны / серыі' },
        lp_d_director: { ru: 'Режиссёр', uk: 'Режисер', en: 'Director', be: 'Рэжысёр' },
        lp_d_creator: { ru: 'Создатели', uk: 'Автори', en: 'Created by', be: 'Стваральнікі' },
        lp_d_ratings: { ru: 'Рейтинги', uk: 'Рейтинги', en: 'Ratings', be: 'Рэйтынгі' },
        lp_d_status: { ru: 'Статус', uk: 'Статус', en: 'Status', be: 'Статус' },
        lp_d_budget: { ru: 'Бюджет', uk: 'Бюджет', en: 'Budget', be: 'Бюджэт' },
        lp_d_studios: { ru: 'Студии', uk: 'Студії', en: 'Studios', be: 'Студыі' },
        lp_d_cast: { ru: 'В ролях', uk: 'У ролях', en: 'Cast', be: 'У ролях' },
        lp_d_votes: { ru: 'голосов', uk: 'голосів', en: 'votes', be: 'галасоў' }
    };

    function t(key) {
        return Lampa.Lang.translate(key);
    }

    /* ------------------------------------------------------------------ */
    /* Утилиты                                                            */
    /* ------------------------------------------------------------------ */

    function bool(name, def) {
        var v = Lampa.Storage.get(name, def);
        return v === true || v === 'true';
    }

    function str(name, def) {
        var v = Lampa.Storage.get(name, def);
        return v === undefined || v === null || v === '' ? def : String(v);
    }

    function enabled() {
        return bool('lp_enabled', true);
    }

    function isTvScreen() {
        try {
            return Lampa.Platform.screen('tv');
        } catch (e) {
            return true;
        }
    }

    function year(item) {
        var d = (item.release_date || item.first_air_date || '') + '';
        return d.length >= 4 && d.slice(0, 4) !== '0000' ? d.slice(0, 4) : '';
    }

    function rating(item) {
        var imdb = parseFloat(item.imdb_rating);
        if (imdb > 0) return { source: 'IMDb', value: Math.min(imdb, 10).toFixed(1) };
        var tmdb = parseFloat(item.vote_average);
        if (tmdb > 0) return { source: 'TMDB', value: Math.min(tmdb, 10).toFixed(1) };
        return null;
    }

    function is4k(item) {
        var q = (item.quality || item.release_quality || '') + '';
        return /(^|[^0-9a-z])(4k|2160p?|uhd)([^0-9a-z]|$)/i.test(q);
    }

    function isSeries(item) {
        return Boolean(item.name || item.first_air_date || item.number_of_seasons);
    }

    function img(path, size) {
        if (!path) return '';
        if (/^https?:/i.test(path)) return path;
        try {
            return Lampa.Api.img(path, size);
        } catch (e) {
            return 'https://image.tmdb.org/t/p/' + size + path;
        }
    }

    function names(list, limit) {
        if (!list || !list.length) return '';
        var out = [];
        for (var i = 0; i < list.length && out.length < (limit || 99); i++) {
            var n = list[i] && (list[i].name || list[i].title);
            if (n) out.push(n);
        }
        return out.join(', ');
    }

    /* ------------------------------------------------------------------ */
    /* Применение настроек: классы на body                                */
    /* ------------------------------------------------------------------ */

    function apply() {
        var body = $('body');
        var on = enabled();
        var size = str('lp_card_size', 'standard');

        body.toggleClass('lp-theme', on);
        body.toggleClass('lp-nav-on', on && bool('lp_nav', true));
        body.toggleClass('lp-glass', on && bool('lp_glass', true));
        body.toggleClass('lp-noanim', !bool('animation', true));
        body.removeClass('lp-cards--compact lp-cards--standard lp-cards--large');
        body.addClass('lp-cards--' + (/^(compact|standard|large)$/.test(size) ? size : 'standard'));
        body.toggleClass('lp-tv', isTvScreen());
    }

    /* ------------------------------------------------------------------ */
    /* Верхняя навигация                                                  */
    /* ------------------------------------------------------------------ */

    var NAV = [
        { action: 'main', title: 'menu_main' },
        { action: 'movie', title: 'menu_movies' },
        { action: 'tv', title: 'menu_tv' },
        { action: 'cartoon', title: 'menu_multmovie' }
    ];

    var nav = null;

    // Тот же код, что в оригинальном меню (src/interaction/menu/menu.js) — используется,
    // только если пункт меню удалён из DOM другим плагином.
    function fallbackRoute(action) {
        var source = (Lampa.Storage.field('source') || 'tmdb') + '';
        var suffix = ' - ' + source.toUpperCase();

        if (action === 'main') {
            Lampa.Router.call('main', { title: t('title_main') + suffix });
        } else if (action === 'movie' || action === 'tv') {
            Lampa.Router.call('category', {
                url: action,
                title: (action === 'movie' ? t('menu_movies') : t('menu_tv')) + suffix,
                source: source
            });
        } else if (action === 'cartoon') {
            Lampa.Router.call('category', { url: 'movie', title: t('menu_multmovie') + suffix, genres: 16 });
        }
    }

    function navigate(action) {
        // Запускаем оригинальный пункт меню: сохраняется вся логика Lampa
        // (события menu:action для плагинов, обновление текущего раздела, родительский контроль).
        var item = $('.menu .menu__item[data-action="' + action + '"]').eq(0);
        if (item.length) item.trigger('hover:enter');
        else fallbackRoute(action);
    }

    function activeKey(object) {
        if (!object) return '';
        if (object.component === 'main') return 'main';
        if (object.component === 'category') {
            if (object.url === 'movie' && parseInt(object.genres, 10) === 16) return 'cartoon';
            if (!object.genres && object.url === 'movie') return 'movie';
            if (!object.genres && object.url === 'tv') return 'tv';
        }
        return '';
    }

    function markNav(object) {
        var key = activeKey(object);
        $('body').toggleClass('lp-on-section', Boolean(key));
        if (!nav) return;
        nav.find('.lp-nav__item').each(function () {
            var el = $(this);
            el.toggleClass('lp-nav__item--active', el.attr('data-lp-action') === key);
        });
    }

    function buildNav() {
        if (nav) return;
        var head = Lampa.Head && Lampa.Head.render ? Lampa.Head.render() : $('.head');
        var bodyEl = head.find('.head__body');
        if (!bodyEl.length) return;

        nav = $('<div class="lp-nav"></div>');

        NAV.forEach(function (n) {
            var el = $('<div class="lp-nav__item selector" data-lp-action="' + n.action + '"><span></span></div>');
            el.find('span').text(t(n.title));
            el.on('hover:enter', function () {
                navigate(n.action);
            });
            nav.append(el);
        });

        var title = bodyEl.find('.head__title');
        if (title.length) title.before(nav);
        else bodyEl.append(nav);

        var active = Lampa.Activity.active && Lampa.Activity.active();
        markNav(active);
    }

    /* ------------------------------------------------------------------ */
    /* Кинематографический баннер (main / category)                       */
    /* ------------------------------------------------------------------ */

    var NEW_LINE = /новинк|новое|нове|new|now playing|in theat|в прокат|у прокат|кинозал|кінозал|premiere|прем.?єр|премьер|сейчас в кино/i;

    function Hero(comp) {
        this.comp = comp;
        this.items = [];
        this.index = -1;
        this.layer = 0;
        this.timer = null;
        this.alive = true;
        this.playing = false;

        this.el = $(
            '<div class="lp-hero lp-hero--empty">' +
                '<div class="lp-hero__layer"></div>' +
                '<div class="lp-hero__layer"></div>' +
                '<div class="lp-hero__shade"></div>' +
                '<div class="lp-hero__info">' +
                    '<div class="lp-hero__meta"></div>' +
                    '<div class="lp-hero__title"></div>' +
                    '<div class="lp-hero__descr"></div>' +
                    '<div class="lp-hero__dots"></div>' +
                '</div>' +
            '</div>'
        );

        // Баннер не фокусируется и не содержит кнопок: навигация пультом остаётся в подборках.
        this.layers = this.el.find('.lp-hero__layer');
        this.info = this.el.find('.lp-hero__info');
    }

    Hero.prototype.feed = function (lines) {
        if (!this.alive || !lines || !lines.length) return;

        var seen = {};
        var pool = [];

        for (var i = 0; i < this.items.length; i++) seen[this.items[i].id] = true;

        for (var l = 0; l < lines.length && pool.length + this.items.length < 8; l++) {
            var res = lines[l] && lines[l].results;
            if (!res || !res.length) continue;

            for (var r = 0; r < res.length && pool.length + this.items.length < 8; r++) {
                var it = res[r];
                if (!it || !it.id || seen[it.id] || !it.backdrop_path) continue;
                if (!(it.title || it.name)) continue;
                seen[it.id] = true;
                pool.push(it);
                // не больше двух баннеров из одной подборки — разнообразнее
                if (pool.filter(function (p) { return res.indexOf(p) >= 0; }).length >= 2) break;
            }
        }

        if (!pool.length) return;

        var first = !this.items.length;
        this.items = this.items.concat(pool);
        this.renderDots();

        if (first) {
            this.el.removeClass('lp-hero--empty');
            $(this.comp.render(true)).addClass('lp-heroed');
            this.show(0);
            this.play();
        }
    };

    Hero.prototype.renderDots = function () {
        var dots = this.el.find('.lp-hero__dots').empty();
        for (var i = 0; i < this.items.length; i++) dots.append('<span></span>');
        this.markDot();
    };

    Hero.prototype.markDot = function () {
        var idx = this.index;
        this.el.find('.lp-hero__dots span').each(function (i) {
            $(this).toggleClass('active', i === idx);
        });
    };

    Hero.prototype.show = function (index) {
        var self = this;
        var item = this.items[index];
        if (!item) return;

        var url = img(item.backdrop_path, 'w1280');
        var picture = new Image();

        picture.onload = function () {
            if (!self.alive) return;

            self.index = index;
            self.layer = self.layer ? 0 : 1;

            var next = self.layers.eq(self.layer);
            var prev = self.layers.eq(self.layer ? 0 : 1);

            next.css('background-image', 'url("' + url + '")');
            // принудительный reflow, чтобы переход opacity сработал на старых движках
            void next[0].offsetWidth;
            next.addClass('lp-hero__layer--on');
            prev.removeClass('lp-hero__layer--on');

            self.info.addClass('lp-hero__info--out');

            setTimeout(function () {
                if (!self.alive) return;
                self.fill(item);
                self.info.removeClass('lp-hero__info--out');
                self.markDot();
            }, 260);
        };

        picture.onerror = function () {
            // битое изображение — убираем из ротации
            self.items.splice(index, 1);
            self.renderDots();
            if (!self.items.length) {
                self.el.addClass('lp-hero--empty');
                $(self.comp.render(true)).removeClass('lp-heroed');
                self.stop();
            }
        };

        picture.src = url;
    };

    Hero.prototype.fill = function (item) {
        var meta = [];
        var y = year(item);
        var r = rating(item);

        meta.push('<span class="lp-hero__type">' + t(isSeries(item) ? 'lp_series' : 'lp_movie') + '</span>');
        if (y) meta.push('<span>' + y + '</span>');
        if (r) meta.push('<span class="lp-hero__rate"><b>' + r.source + '</b> ' + r.value + '</span>');
        if (is4k(item)) meta.push('<span class="lp-badge-4k">4K</span>');

        this.el.find('.lp-hero__meta').html(meta.join('<i></i>'));
        var name = item.title || item.name || '';
        this.el.find('.lp-hero__title').text(name).toggleClass('lp-hero__title--long', name.length > 22);

        var descr = (item.overview || '') + '';
        if (descr.length > 220) descr = descr.slice(0, 217).replace(/\s+\S*$/, '') + '…';
        this.el.find('.lp-hero__descr').text(descr);
    };

    Hero.prototype.play = function () {
        var self = this;
        this.stop();
        if (!this.alive || this.items.length < 2) return;

        var sec = parseInt(str('lp_hero_interval', '8'), 10) || 8;

        this.playing = true;
        this.timer = setInterval(function () {
            if (document.hidden) return;
            if (self.el.hasClass('lp-hero--collapsed') && isTvScreen()) return;
            self.show((self.index + 1) % self.items.length);
        }, sec * 1000);
    };

    Hero.prototype.stop = function () {
        this.playing = false;
        clearInterval(this.timer);
        this.timer = null;
    };

    Hero.prototype.sync = function () {
        var active = this.comp.active || 0;
        var collapsed = active > 0;
        this.el.toggleClass('lp-hero--collapsed', collapsed);
        $(this.comp.render(true)).toggleClass('lp-heroed--collapsed', collapsed);
    };

    Hero.prototype.destroy = function () {
        this.alive = false;
        this.stop();
        this.el.remove();
    };

    function markLine(item, data) {
        try {
            var el = $(item.render(true));
            el.addClass('lp-line');
            if (data && data.title && NEW_LINE.test(data.title + '')) el.addClass('lp-line--new');
        } catch (e) {}
    }

    function attachScreen(object) {
        var slide = object && object.activity;
        var comp = slide && slide.component;

        if (!comp || typeof comp.use !== 'function' || !comp.scroll || !comp.render) return;
        if (comp.lp_attached) return;
        comp.lp_attached = true;

        var root = $(comp.render(true));
        root.addClass('lp-screen');

        try {
            $(comp.scroll.render(true)).addClass('lp-screen__scroll');
        } catch (e) {}

        var hero = null;

        if (enabled() && bool('lp_hero', true)) {
            hero = new Hero(comp);
            root.prepend(hero.el);
        }

        function hookLine(item, data) {
            markLine(item, data);
            if (hero && typeof item.use === 'function') {
                item.use({
                    onToggle: function () {
                        hero.sync();
                    }
                });
            }
        }

        comp.use({
            onAppend: function (item, data) {
                hookLine(item, data);
            },
            onBuild: function (data) {
                if (hero) hero.feed(data);
            },
            onDown: function () {
                if (hero) hero.sync();
            },
            onUp: function () {
                if (hero) hero.sync();
            },
            onStart: function () {
                if (hero) {
                    hero.sync();
                    hero.play();
                }
            },
            onPause: function () {
                if (hero) hero.stop();
            },
            onDestroy: function () {
                if (hero) hero.destroy();
            }
        });

        // Плагин загружен после того, как экран уже построен
        if (comp.items && comp.items.length) {
            var lines = [];
            comp.items.forEach(function (item) {
                hookLine(item, item.data);
                if (item.data) lines.push(item.data);
            });
            if (hero) {
                hero.feed(lines);
                hero.sync();
            }
        }
    }

    /* ------------------------------------------------------------------ */
    /* Карточки: рейтинг, 4K                                              */
    /* ------------------------------------------------------------------ */

    function decorateCard(card) {
        var data = card.data || {};
        var root = $(card.html);
        var view = root.find('.card__view');

        if (!view.length || root.hasClass('card--lp')) return;

        root.addClass('card--lp');

        var r = rating(data);
        if (r) {
            var badge = $('<div class="card__lp-rate"><b></b><span></span></div>');
            badge.find('b').text(r.source);
            badge.find('span').text(r.value);
            badge.toggleClass('card__lp-rate--imdb', r.source === 'IMDb');
            view.append(badge);
        }

        if (is4k(data)) view.append('<div class="card__lp-4k lp-badge-4k">4K</div>');
    }

    function patchCards() {
        if (!Lampa.Maker || typeof Lampa.Maker.map !== 'function') return false;

        var map;
        try {
            map = Lampa.Maker.map('Card');
        } catch (e) {
            return false;
        }

        // Модуль Ratting входит в базовый набор модулей карточки (src/interaction/card/module)
        var mod = map && (map.Ratting || map.Rating);
        if (!mod || mod.lp_patched) return Boolean(mod);

        var original = mod.onCreate;

        mod.onCreate = function () {
            if (typeof original === 'function') original.apply(this, arguments);
            try {
                decorateCard(this);
            } catch (e) {}
        };

        mod.lp_patched = true;
        return true;
    }

    /* ------------------------------------------------------------------ */
    /* Страница фильма: кнопка «Подробнее»                                */
    /* ------------------------------------------------------------------ */

    function row(label, value) {
        var el = $('<div class="lp-details__row selector"><div class="lp-details__label"></div><div class="lp-details__value"></div></div>');
        el.find('.lp-details__label').text(label);
        if (value && value.jquery) el.find('.lp-details__value').append(value);
        else el.find('.lp-details__value').text(value);
        return el;
    }

    function openDetails(data, back) {
        var m = data.movie || {};
        var persons = data.persons || {};
        var html = $('<div class="lp-details"></div>');
        var original = m.original_title || m.original_name;
        var title = m.title || m.name || '';
        var y = year(m);

        if (original && original !== title) html.append(row(t('lp_d_original'), original));
        if (y) html.append(row(t('lp_d_year'), y));
        if (m.genres && m.genres.length) html.append(row(t('lp_d_genres'), names(m.genres)));

        var countries = names(m.production_countries) || (m.origin_country || []).join(', ');
        if (countries) html.append(row(t('lp_d_country'), countries));

        var runtime = m.runtime || (m.episode_run_time && m.episode_run_time[0]);
        if (runtime) html.append(row(t('lp_d_runtime'), runtime + ' ' + t('lp_d_min')));

        if (m.number_of_seasons) {
            html.append(row(t('lp_d_seasons'), m.number_of_seasons + (m.number_of_episodes ? ' / ' + m.number_of_episodes : '')));
        }

        var directors = (persons.crew || []).filter(function (p) {
            return p.job === 'Director';
        });
        if (directors.length) html.append(row(t('lp_d_director'), names(directors, 3)));
        else if (m.created_by && m.created_by.length) html.append(row(t('lp_d_creator'), names(m.created_by, 3)));

        var rates = $('<div class="lp-details__rates"></div>');
        function rate(src, val, extra) {
            var v = parseFloat(val);
            if (!(v > 0)) return;
            var el = $('<span class="lp-details__rate"><b></b> <span></span></span>');
            el.find('b').text(src);
            el.find('span').text(Math.min(v, 10).toFixed(1) + (extra ? ' · ' + extra : ''));
            rates.append(el);
        }
        rate('IMDb', m.imdb_rating);
        rate('TMDB', m.vote_average, m.vote_count ? m.vote_count + ' ' + t('lp_d_votes') : '');
        rate('KP', m.kp_rating);
        if (rates.children().length) html.append(row(t('lp_d_ratings'), rates));

        if (m.status) html.append(row(t('lp_d_status'), m.status));
        if (m.budget > 0) html.append(row(t('lp_d_budget'), '$' + String(m.budget).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')));

        var studios = names(m.production_companies || m.networks, 3);
        if (studios) html.append(row(t('lp_d_studios'), studios));

        var cast = (persons.cast || []).slice(0, 12);
        if (cast.length) {
            var castBox = $('<div class="lp-details__cast"></div>');
            html.append('<div class="lp-details__head"></div>');
            html.find('.lp-details__head').last().text(t('lp_d_cast'));

            cast.forEach(function (p) {
                var photo = p.profile_path ? img(p.profile_path, 'w185') : (p.img || '');
                var el = $('<div class="lp-person selector"><div class="lp-person__photo"></div><div class="lp-person__name"></div><div class="lp-person__role"></div></div>');
                if (photo) el.find('.lp-person__photo').append($('<img>').attr('src', photo));
                else el.find('.lp-person__photo').addClass('lp-person__photo--empty').text(((p.name || '?') + '').charAt(0));
                el.find('.lp-person__name').text(p.name || '');
                el.find('.lp-person__role').text(p.character || '');
                el.on('hover:enter', function () {
                    Lampa.Modal.close();
                    Lampa.Router.call('actor', p);
                });
                castBox.append(el);
            });

            html.append(castBox);
        }

        Lampa.Modal.open({
            title: title,
            html: html,
            size: 'medium',
            mask: true,
            onBack: function () {
                Lampa.Modal.close();
                back();
            }
        });
    }

    function decorateFull(e) {
        var body = e.body;
        if (!body || !body.find) return;

        body.addClass('lp-full');

        var buttons = body.find('.full-start-new__buttons');
        if (!buttons.length || buttons.find('.lp-btn-more').length) return;

        var btn = $(
            '<div class="full-start__button selector lp-btn-more">' +
                '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">' +
                    '<circle cx="12" cy="12" r="9.5" stroke="currentColor" stroke-width="2"/>' +
                    '<path d="M12 10.5v6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>' +
                    '<circle cx="12" cy="7.4" r="1.3" fill="currentColor"/>' +
                '</svg>' +
                '<span></span>' +
            '</div>'
        );

        btn.find('span').text(t('lp_more'));

        // Запоминаем кнопку как последнюю в блоке кнопок (как это делает start.js для своих
        // кнопок), чтобы после закрытия окна фокус вернулся именно на неё.
        btn.on('hover:focus hover:enter hover:hover hover:touch', function () {
            var items = (e.link && e.link.items) || [];
            for (var i = 0; i < items.length; i++) {
                if (items[i] && items[i].html && $(items[i].html).find(btn).length) {
                    items[i].last = btn[0];
                    break;
                }
            }
        });

        btn.on('hover:enter', function () {
            openDetails(e.data || {}, function () {
                Lampa.Controller.toggle('content');
            });
        });

        var options = buttons.find('.button--options');
        if (options.length) options.before(btn);
        else buttons.append(btn);
    }

    /* ------------------------------------------------------------------ */
    /* Настройки (оригинальная система Lampa.SettingsApi)                 */
    /* ------------------------------------------------------------------ */

    var ICON = '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">' +
        '<rect x="2.5" y="4" width="19" height="13" rx="2.5" stroke="currentColor" stroke-width="2"/>' +
        '<path d="M8 21h8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' +
        '<path d="M6.5 13.5l3.2-3.6 2.6 2.4 4.2-4.8" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' +
        '</svg>';

    function addSettings() {
        if (!Lampa.SettingsApi) return;

        var C = 'lp_theme';

        Lampa.SettingsApi.addComponent({ component: C, name: t('lp_settings_title'), icon: ICON });

        Lampa.SettingsApi.addParam({
            component: C,
            param: { name: 'lp_enabled', type: 'trigger', default: true },
            field: { name: t('lp_enabled'), description: t('lp_enabled_descr') },
            onChange: apply
        });

        Lampa.SettingsApi.addParam({
            component: C,
            param: { name: 'lp_nav', type: 'trigger', default: true },
            field: { name: t('lp_nav'), description: t('lp_nav_descr') },
            onChange: apply
        });

        Lampa.SettingsApi.addParam({
            component: C,
            param: { name: 'lp_hero', type: 'trigger', default: true },
            field: { name: t('lp_hero'), description: t('lp_hero_descr') },
            onChange: apply
        });

        var sec = t('lp_sec');
        var intervals = {};
        ['6', '8', '12', '20'].forEach(function (s) {
            intervals[s] = s + ' ' + sec;
        });

        Lampa.SettingsApi.addParam({
            component: C,
            param: { name: 'lp_hero_interval', type: 'select', values: intervals, default: '8' },
            field: { name: t('lp_hero_interval') },
            onChange: apply
        });

        Lampa.SettingsApi.addParam({
            component: C,
            param: {
                name: 'lp_card_size',
                type: 'select',
                values: { compact: t('lp_card_compact'), standard: t('lp_card_standard'), large: t('lp_card_large') },
                default: 'standard'
            },
            field: { name: t('lp_card_size') },
            onChange: apply
        });

        Lampa.SettingsApi.addParam({
            component: C,
            param: { name: 'lp_glass', type: 'trigger', default: true },
            field: { name: t('lp_glass'), description: t('lp_glass_descr') },
            onChange: apply
        });
    }

    /* ------------------------------------------------------------------ */
    /* Запуск                                                             */
    /* ------------------------------------------------------------------ */

    function injectCss() {
        if (document.getElementById('lp-theme-css')) return;
        var style = document.createElement('style');
        style.id = 'lp-theme-css';
        style.textContent = CSS;
        document.head.appendChild(style);
    }

    function onActivity(e) {
        if (e.type === 'init' && (e.component === 'main' || e.component === 'category')) {
            try {
                attachScreen(e.object);
            } catch (err) {
                console.warn('Lampa theme', 'attach error:', err && err.message);
            }
        }
        if (e.type === 'start') markNav(e.object);
    }

    function onFull(e) {
        if (e.type !== 'complite' || !enabled()) return;
        try {
            decorateFull(e);
        } catch (err) {
            console.warn('Lampa theme', 'full error:', err && err.message);
        }
    }

    function ready() {
        apply();
        addSettings();
        buildNav();

        // Экран, открытый до загрузки плагина
        var active = Lampa.Activity.active && Lampa.Activity.active();
        if (active && (active.component === 'main' || active.component === 'category')) {
            try {
                attachScreen(active);
            } catch (err) {}
        }
        markNav(active);

        Lampa.Storage.listener.follow('change', function (e) {
            if (e && e.name && (/^lp_/.test(e.name) || e.name === 'animation')) apply();
        });
    }

    function boot() {
        Lampa.Lang.add(LANG);
        injectCss();
        patchCards();

        // Подписки до готовности приложения: первый экран создаётся раньше события ready
        Lampa.Listener.follow('activity', onActivity);
        Lampa.Listener.follow('full', onFull);

        if (window.appready) ready();
        else {
            Lampa.Listener.follow('app', function (e) {
                if (e.type === 'ready') ready();
            });
        }

        window.lampa_theme = { version: VERSION, apply: apply };
    }

    if (window.Lampa && Lampa.Listener) boot();
    else {
        // Плагин подключён раньше ядра — ждём появления Lampa
        var tries = 0;
        var wait = setInterval(function () {
            if (window.Lampa && Lampa.Listener && Lampa.Lang) {
                clearInterval(wait);
                boot();
            } else if (++tries > 200) clearInterval(wait);
        }, 50);
    }
})();
