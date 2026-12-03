/* Lampa Actors plugin v1.0.0 */
(function () {

    var css = ".actors-screen { padding: 1.5em 1.5em 3em; }\r\n.actors-toolbar { display: flex; flex-wrap: wrap; margin-bottom: 1.2em; }\r\n.actors-btn {\r\n    padding: 0.6em 1.2em; margin: 0 0.8em 0.8em 0; border-radius: 1em;\r\n    background: rgba(255,255,255,0.1); font-size: 1.1em; line-height: 1.3;\r\n}\r\n.actors-btn.focus, .actors-btn.hover { background: #fff; color: #000; }\r\n.actors-btn--active { background: rgba(255,255,255,0.3); }\r\n.actors-empty { padding: 3em 1em; font-size: 1.3em; opacity: 0.7; text-align: center; }\r\n.actors-section-title { font-size: 1.5em; font-weight: 600; margin: 1em 0 0.6em; }\r\n\r\n.actors-grid { display: flex; flex-wrap: wrap; }\r\n.actors-tile {\r\n    position: relative; width: 11em; margin: 0 1.2em 1.6em 0;\r\n    border-radius: 1em; padding: 0.4em; box-sizing: border-box;\r\n}\r\n.actors-tile__photo {\r\n    width: 100%; padding-bottom: 127%; position: relative; border-radius: 0.8em;\r\n    overflow: hidden; background: rgba(255,255,255,0.06);\r\n}\r\n.actors-tile__photo img { position: absolute; left: 0; top: 0; width: 100%; height: 100%; object-fit: cover; }\r\n.actors-tile__name { margin-top: 0.6em; font-size: 1.1em; font-weight: 600; line-height: 1.25; }\r\n.actors-tile__sub { font-size: 0.9em; opacity: 0.6; margin-top: 0.2em; min-height: 1.1em; }\r\n.actors-tile.focus, .actors-tile.hover { background: rgba(255,255,255,0.12); }\r\n.actors-tile.focus .actors-tile__photo { box-shadow: 0 0 0 0.25em #fff; }\r\n.actors-tile--favorite .actors-tile__photo { box-shadow: 0 0 0 0.2em #f5c518; }\r\n\r\n.actors-badge {\r\n    position: absolute; top: 0.8em; padding: 0.15em 0.5em; border-radius: 0.5em;\r\n    font-size: 0.9em; font-weight: 700; line-height: 1.3;\r\n}\r\n.actors-badge--fav { left: 0.8em; background: #f5c518; color: #000; }\r\n.actors-badge--new { right: 0.8em; background: #e53935; color: #fff; }\r\n.actors-badge--rank { left: 0.8em; background: rgba(0,0,0,0.7); color: #fff; }\r\n.actors-badge--vote { right: 0.8em; background: rgba(0,0,0,0.75); color: #fff; }\r\n.actors-badge--seen { left: 0.8em; background: #43a047; color: #fff; }\r\n.actors-badge--label { left: 0.8em; top: auto; bottom: 4.6em; background: #1e88e5; color: #fff; }\r\n\r\n.actors-work {\r\n    position: relative; width: 10em; margin: 0 1.2em 1.6em 0; padding: 0.4em;\r\n    border-radius: 1em; box-sizing: border-box;\r\n}\r\n.actors-work__poster {\r\n    width: 100%; padding-bottom: 150%; position: relative; border-radius: 0.8em;\r\n    overflow: hidden; background: rgba(255,255,255,0.06);\r\n}\r\n.actors-work__poster img { position: absolute; left: 0; top: 0; width: 100%; height: 100%; object-fit: cover; }\r\n.actors-work__title { margin-top: 0.6em; font-size: 1em; font-weight: 600; line-height: 1.25; }\r\n.actors-work__meta { font-size: 0.85em; opacity: 0.6; margin-top: 0.2em; }\r\n.actors-work.focus, .actors-work.hover { background: rgba(255,255,255,0.12); }\r\n.actors-work.focus .actors-work__poster { box-shadow: 0 0 0 0.25em #fff; }\r\n.actors-work--seen .actors-work__poster img { opacity: 0.55; }\r\n\r\n.button--actors-sub.actors-sub--active:not(.focus) { color: #f5c518; }\r\n\r\n.full-person { position: relative; }\r\n.actors-person__bell { display: none; position: absolute; top: 0.3em; right: 0.3em; font-size: 0.9em; }\r\n.actors-person--subscribed .actors-person__bell { display: block; }\r\n.actors-person--favorite .full-person__photo { box-shadow: 0 0 0 0.2em #f5c518; }\r\n\r\n.actors-stats { display: flex; flex-wrap: wrap; }\r\n.actors-stat {\r\n    width: 15em; margin: 0 1em 1em 0; padding: 1em; border-radius: 1em;\r\n    background: rgba(255,255,255,0.07); box-sizing: border-box;\r\n}\r\n.actors-stat.focus { background: rgba(255,255,255,0.2); }\r\n.actors-stat__label { opacity: 0.6; font-size: 0.9em; }\r\n.actors-stat__value { font-size: 1.5em; font-weight: 700; margin-top: 0.3em; }\r\n\r\n.actors-fav-block { display: flex; align-items: center; padding: 1em; border-radius: 1em; background: rgba(245,197,24,0.12); }\r\n.actors-tg-link { margin-top: 1em; font-size: 1.1em; word-break: break-all; opacity: 0.85; }\r\n\r\n.actors-seen-badge {\r\n    position: absolute; left: 0.5em; bottom: 0.5em; z-index: 2; padding: 0.15em 0.5em;\r\n    border-radius: 0.5em; background: #43a047; color: #fff; font-size: 0.8em; font-weight: 700;\r\n}\r\n.actors-more { display: inline-block; margin-top: 0.5em; }\r\n.actors-tg-code-hint { margin-top: 1em; opacity: 0.7; }\r\n.actors-tg-code { font-size: 2em; font-weight: 700; letter-spacing: 0.08em; font-family: monospace; margin-top: 0.2em; }\r\n\r\n/* ---------- власна сторінка актора ---------- */\r\n.actors-hero { position: relative; margin: -1.5em -1.5em 1.5em; padding: 2.5em 2em 2em; overflow: hidden; border-radius: 0 0 1.5em 1.5em; }\r\n.actors-hero__bg {\r\n    position: absolute; left: 0; top: 0; right: 0; bottom: 0; background-size: cover; background-position: center 20%;\r\n    opacity: 0.35; filter: blur(2px);\r\n}\r\n.actors-hero::after {\r\n    content: ''; position: absolute; left: 0; top: 0; right: 0; bottom: 0;\r\n    background: linear-gradient(90deg, rgba(10,10,20,0.95) 0%, rgba(10,10,20,0.75) 45%, rgba(10,10,20,0.35) 100%),\r\n                linear-gradient(0deg, rgba(10,10,20,0.9) 0%, rgba(10,10,20,0) 40%);\r\n}\r\n.actors-hero__body { position: relative; z-index: 1; display: flex; align-items: flex-start; }\r\n.actors-hero__photo {\r\n    flex: 0 0 15em; width: 15em; height: 21em; border-radius: 1.2em; overflow: hidden; margin-right: 2.2em;\r\n    box-shadow: 0 1em 3em rgba(0,0,0,0.6); background: rgba(255,255,255,0.06);\r\n}\r\n.actors-hero__photo img { width: 100%; height: 100%; object-fit: cover; }\r\n.actors-hero__info { flex: 1; min-width: 0; }\r\n.actors-hero__dept { text-transform: uppercase; letter-spacing: 0.15em; font-size: 0.85em; color: #f5c518; font-weight: 700; }\r\n.actors-hero__name { font-size: 3em; font-weight: 800; line-height: 1.1; margin-top: 0.15em; }\r\n.actors-hero__orig { font-size: 1.2em; opacity: 0.6; margin-top: 0.2em; }\r\n.actors-hero__meta { margin-top: 0.8em; font-size: 1.05em; opacity: 0.85; }\r\n.actors-hero__bio {\r\n    margin-top: 0.9em; max-width: 52em; line-height: 1.45; opacity: 0.8;\r\n    display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden;\r\n}\r\n.actors-hero__chips { margin-top: 1em; display: flex; flex-wrap: wrap; }\r\n.actors-chip {\r\n    padding: 0.3em 0.8em; margin: 0 0.6em 0.6em 0; border-radius: 2em; font-size: 0.95em;\r\n    background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.12);\r\n}\r\n.actors-hero__buttons { margin-top: 1em; display: flex; flex-wrap: wrap; }\r\n.actors-hbtn {\r\n    display: flex; align-items: center; padding: 0.65em 1.2em; margin: 0 0.7em 0.7em 0; border-radius: 0.9em;\r\n    background: rgba(255,255,255,0.12); font-size: 1.05em; font-weight: 600;\r\n}\r\n.actors-hbtn__ico { margin-right: 0.5em; }\r\n.actors-hbtn--primary { background: rgba(245,197,24,0.2); }\r\n.actors-hbtn--active .actors-hbtn__ico, .actors-hbtn--gold .actors-hbtn__ico { color: #f5c518; }\r\n.actors-hbtn.focus, .actors-hbtn.hover { background: #fff; color: #000; }\r\n\r\n.actors-row { margin-bottom: 1.6em; }\r\n.actors-row__head { display: flex; align-items: baseline; margin-bottom: 0.7em; }\r\n.actors-row__title { font-size: 1.5em; font-weight: 700; }\r\n.actors-row__count { margin-left: 0.6em; opacity: 0.45; font-size: 1.1em; }\r\n.actors-row__line { display: flex; flex-wrap: nowrap; padding: 0.4em 0.2em; }\r\n.actors-row__line .actors-work { flex: 0 0 10em; }\r\n.actors-more-tile {\r\n    flex: 0 0 9em; height: 14.5em; margin: 0.4em 1.2em 0 0; border-radius: 1em; display: flex; flex-direction: column;\r\n    align-items: center; justify-content: center; background: rgba(255,255,255,0.08); font-size: 1.2em; font-weight: 700;\r\n}\r\n.actors-more-tile span { opacity: 0.5; font-size: 0.8em; margin-top: 0.3em; }\r\n.actors-more-tile.focus { background: #fff; color: #000; }\r\n.actors-photo { flex: 0 0 9em; height: 13.5em; margin-right: 1em; border-radius: 1em; overflow: hidden; background: rgba(255,255,255,0.06); }\r\n.actors-photo img { width: 100%; height: 100%; object-fit: cover; }\r\n.actors-photo.focus { box-shadow: 0 0 0 0.25em #fff; }\r\n.actors-photo-full { text-align: center; }\r\n.actors-photo-full img { max-width: 100%; max-height: 75vh; border-radius: 1em; }\r\n.actors-work .actors-badge--label { top: 0.8em; bottom: auto; left: 0.8em; right: auto; background: rgba(30,136,229,0.95); }\r\n.actors-row__loading { opacity: 0.5; padding: 1em 0.2em 2em; }\r\n.actors-row__line .actors-tile { flex: 0 0 10em; width: 10em; margin-right: 1.2em; }\r\n\r\n.actors-tg-banner {\r\n    display: flex; align-items: center; justify-content: space-between; padding: 1em 1.3em; margin: 0 0 1.4em;\r\n    border-radius: 1em; background: linear-gradient(90deg, rgba(42,171,238,0.25), rgba(42,171,238,0.08)); font-size: 1.1em;\r\n}\r\n.actors-tg-banner__btn { padding: 0.5em 1.1em; border-radius: 0.8em; background: #2aabee; color: #fff; font-weight: 700; white-space: nowrap; margin-left: 1em; }\r\n.actors-tg-banner.focus { background: #fff; color: #000; }\r\n.actors-tg-banner--on { background: rgba(67,160,71,0.18); font-size: 1em; padding: 0.7em 1.1em; }\r\n.actors-tg-steps div { margin-bottom: 0.35em; line-height: 1.4; }\r\n\r\n/* ---------- хаб «Мої актори» ---------- */\r\n.actors-hub .actors-toolbar { margin-bottom: 1.4em; }\r\n.actors-tab { font-size: 1.3em; padding: 0.6em 1.4em; border-radius: 1.2em; margin-right: 0.8em; }\r\n.actors-tab--active { background: rgba(245,197,24,0.25); color: #f5c518; }\r\n.actors-tab.focus, .actors-tab.hover { background: #fff; color: #000; }\r\n.actors-chips { display: flex; flex-wrap: wrap; margin-bottom: 1.2em; }\r\n.actors-chip-btn { padding: 0.45em 1em; margin: 0 0.6em 0.6em 0; border-radius: 2em; background: rgba(255,255,255,0.08); font-size: 1em; }\r\n.actors-chip-btn--active { background: rgba(255,255,255,0.25); font-weight: 700; }\r\n.actors-chip-btn.focus, .actors-chip-btn.hover { background: #fff; color: #000; }\r\n.actors-hint { opacity: 0.45; font-size: 0.95em; margin: 0.5em 0 2em; }\r\n.actors-empty-box { padding: 2em 0; }\r\n.actors-empty-box .actors-empty { text-align: left; padding: 0 0 1em; }\r\n.actors-search {\r\n    display: flex; align-items: center; padding: 1em 1.4em; margin-bottom: 1.4em; border-radius: 1.2em;\r\n    background: rgba(255,255,255,0.1); font-size: 1.3em; max-width: 40em;\r\n}\r\n.actors-search__ico { margin-right: 0.7em; }\r\n.actors-search--empty .actors-search__text { opacity: 0.55; }\r\n.actors-search.focus, .actors-search.hover { background: #fff; color: #000; }\r\n.actors-badge--sub { right: 0.8em; background: #43a047; color: #fff; }\r\n\r\n/* родич без сторінки в TMDB */\r\n.actors-tile--plain .actors-tile__photo { opacity: 0.55; }\r\n";

    // Локалізація. Українська — мова за замовчуванням (фолбек), далі en, ru.
    // Lampa.Lang.translate() при відсутньому ключі падає на 'ru', тому для власних
    // рядків використовуємо t(), який падає на 'uk'.

    var STRINGS = {
      actors_title: {
        uk: 'Мої актори',
        en: 'My actors',
        ru: 'Мои актёры'
      },
      actors_plugin_name: {
        uk: 'Актори',
        en: 'Actors',
        ru: 'Актёры'
      },
      actors_subscribe: {
        uk: 'Підписатися',
        en: 'Subscribe',
        ru: 'Подписаться'
      },
      actors_unsubscribe: {
        uk: 'Відписатися',
        en: 'Unsubscribe',
        ru: 'Отписаться'
      },
      actors_subscribed: {
        uk: 'Ви підписалися на',
        en: 'Subscribed to',
        ru: 'Вы подписались на'
      },
      actors_unsubscribed: {
        uk: 'Ви відписалися від',
        en: 'Unsubscribed from',
        ru: 'Вы отписались от'
      },
      actors_favorite: {
        uk: 'Улюблений актор',
        en: 'Favorite actor',
        ru: 'Любимый актёр'
      },
      actors_favorite_set: {
        uk: 'Зробити улюбленим',
        en: 'Make favorite',
        ru: 'Сделать любимым'
      },
      actors_favorite_unset: {
        uk: 'Прибрати з улюблених',
        en: 'Remove from favorite',
        ru: 'Убрать из любимых'
      },
      actors_rate: {
        uk: 'Моя оцінка',
        en: 'My rating',
        ru: 'Моя оценка'
      },
      actors_rate_none: {
        uk: 'Без оцінки',
        en: 'No rating',
        ru: 'Без оценки'
      },
      actors_best: {
        uk: 'Найкращий актор для мене',
        en: 'My best actor',
        ru: 'Лучший актёр для меня'
      },
      actors_empty: {
        uk: 'Ви ще ні на кого не підписані. Відкрийте сторінку актора й натисніть «Підписатися».',
        en: 'No subscriptions yet. Open an actor page and press "Subscribe".',
        ru: 'Вы ещё ни на кого не подписаны. Откройте страницу актёра и нажмите «Подписаться».'
      },
      actors_sort: {
        uk: 'Сортування',
        en: 'Sort',
        ru: 'Сортировка'
      },
      actors_sort_name: {
        uk: 'За ім\'ям',
        en: 'By name',
        ru: 'По имени'
      },
      actors_sort_date: {
        uk: 'За датою підписки',
        en: 'By subscription date',
        ru: 'По дате подписки'
      },
      actors_sort_new: {
        uk: 'За новими роботами',
        en: 'By new works',
        ru: 'По новым работам'
      },
      actors_sort_rating: {
        uk: 'За моєю оцінкою',
        en: 'By my rating',
        ru: 'По моей оценке'
      },
      actors_new_works: {
        uk: 'нових',
        en: 'new',
        ru: 'новых'
      },
      actors_open: {
        uk: 'Відкрити сторінку',
        en: 'Open page',
        ru: 'Открыть страницу'
      },
      actors_actions: {
        uk: 'Дії',
        en: 'Actions',
        ru: 'Действия'
      },
      actors_long_hint: {
        uk: 'Утримуйте OK на акторі для підписки',
        en: 'Hold OK on an actor to subscribe',
        ru: 'Удерживайте OK на актёре для подписки'
      },
      actors_own_page: {
        uk: 'Власна сторінка актора',
        en: 'Custom actor page',
        ru: 'Собственная страница актёра'
      },
      actors_own_page_descr: {
        uk: 'Відкривати актора на сторінці плагіна замість стандартної',
        en: 'Open actors in the plugin page instead of the standard one',
        ru: 'Открывать актёра на странице плагина вместо стандартной'
      },
      actors_dept_acting: {
        uk: 'Актор',
        en: 'Actor',
        ru: 'Актёр'
      },
      actors_dept_directing: {
        uk: 'Режисер',
        en: 'Director',
        ru: 'Режиссёр'
      },
      actors_dept_writing: {
        uk: 'Сценарист',
        en: 'Writer',
        ru: 'Сценарист'
      },
      actors_dept_production: {
        uk: 'Продюсер',
        en: 'Producer',
        ru: 'Продюсер'
      },
      actors_rate_do: {
        uk: 'Оцінити',
        en: 'Rate',
        ru: 'Оценить'
      },
      actors_bio: {
        uk: 'Біографія',
        en: 'Biography',
        ru: 'Биография'
      },
      actors_bio_empty: {
        uk: 'Біографії поки немає',
        en: 'No biography yet',
        ru: 'Биографии пока нет'
      },
      actors_filters: {
        uk: 'Фільтри',
        en: 'Filters',
        ru: 'Фильтры'
      },
      actors_classic: {
        uk: 'Класична сторінка',
        en: 'Classic page',
        ru: 'Классическая страница'
      },
      actors_chip_works: {
        uk: 'робіт',
        en: 'works',
        ru: 'работ'
      },
      actors_chip_seen: {
        uk: 'бачили',
        en: 'seen',
        ru: 'видели'
      },
      actors_chip_upcoming: {
        uk: 'анонсів',
        en: 'upcoming',
        ru: 'анонсов'
      },
      actors_row_upcoming: {
        uk: 'Скоро вийде',
        en: 'Coming soon',
        ru: 'Скоро выйдет'
      },
      actors_row_new: {
        uk: 'Нове для вас',
        en: 'New for you',
        ru: 'Новое для вас'
      },
      actors_row_known: {
        uk: 'Найвідоміші',
        en: 'Known for',
        ru: 'Самые известные'
      },
      actors_row_seen: {
        uk: 'Ви вже бачили',
        en: 'You have seen',
        ru: 'Вы уже видели'
      },
      actors_row_photos: {
        uk: 'Фото',
        en: 'Photos',
        ru: 'Фото'
      },
      actors_date_tba: {
        uk: 'Дата невідома',
        en: 'Date TBA',
        ru: 'Дата неизвестна'
      },
      actors_badge_new: {
        uk: 'Нове',
        en: 'New',
        ru: 'Новое'
      },
      actors_all: {
        uk: 'Усі',
        en: 'All',
        ru: 'Все'
      },
      actors_row_costars: {
        uk: 'Часто знімається з',
        en: 'Often works with',
        ru: 'Часто снимается с'
      },
      actors_costar_together: {
        uk: 'разом',
        en: 'together',
        ru: 'вместе'
      },
      actors_costar_loading: {
        uk: 'Рахуємо спільні роботи…',
        en: 'Counting shared works…',
        ru: 'Считаем совместные работы…'
      },
      actors_top: {
        uk: 'Топ акторів',
        en: 'Top actors',
        ru: 'Топ актёров'
      },
      actors_top_day: {
        uk: 'Тренд дня',
        en: 'Trending today',
        ru: 'Тренд дня'
      },
      actors_top_week: {
        uk: 'Тренд тижня',
        en: 'Trending this week',
        ru: 'Тренд недели'
      },
      actors_top_popular: {
        uk: 'Популярні',
        en: 'Popular',
        ru: 'Популярные'
      },
      actors_top_mine: {
        uk: 'Мій рейтинг',
        en: 'My ranking',
        ru: 'Мой рейтинг'
      },
      actors_more: {
        uk: 'Ще',
        en: 'More',
        ru: 'Ещё'
      },
      actors_feed: {
        uk: 'Нове від моїх акторів',
        en: 'New from my actors',
        ru: 'Новое от моих актёров'
      },
      actors_common: {
        uk: 'Спільні фільми',
        en: 'Films together',
        ru: 'Совместные фильмы'
      },
      actors_common_pick: {
        uk: 'Оберіть другого актора',
        en: 'Pick a second actor',
        ru: 'Выберите второго актёра'
      },
      actors_common_none: {
        uk: 'Спільних робіт не знайдено',
        en: 'No shared works found',
        ru: 'Совместных работ не найдено'
      },
      actors_common_need_two: {
        uk: 'Потрібно щонайменше дві підписки',
        en: 'At least two subscriptions are needed',
        ru: 'Нужно минимум две подписки'
      },
      actors_stats: {
        uk: 'Статистика актора',
        en: 'Actor statistics',
        ru: 'Статистика актёра'
      },
      actors_stats_works: {
        uk: 'Кількість робіт',
        en: 'Works',
        ru: 'Количество работ'
      },
      actors_stats_movies: {
        uk: 'Фільмів',
        en: 'Movies',
        ru: 'Фильмов'
      },
      actors_stats_tv: {
        uk: 'Серіалів',
        en: 'TV shows',
        ru: 'Сериалов'
      },
      actors_stats_avg: {
        uk: 'Середній рейтинг TMDB',
        en: 'Average TMDB rating',
        ru: 'Средний рейтинг TMDB'
      },
      actors_stats_best: {
        uk: 'Найкращий фільм',
        en: 'Best film',
        ru: 'Лучший фильм'
      },
      actors_stats_latest: {
        uk: 'Найновіша робота',
        en: 'Latest work',
        ru: 'Новейшая работа'
      },
      actors_stats_years: {
        uk: 'Роки активності',
        en: 'Years active',
        ru: 'Годы активности'
      },
      actors_stats_seen: {
        uk: 'Ви бачили',
        en: 'You have seen',
        ru: 'Вы видели'
      },
      actors_filmography: {
        uk: 'Фільмографія з фільтрами',
        en: 'Filtered filmography',
        ru: 'Фильмография с фильтрами'
      },
      actors_filter_type: {
        uk: 'Тип',
        en: 'Type',
        ru: 'Тип'
      },
      actors_filter_all: {
        uk: 'Усі',
        en: 'All',
        ru: 'Все'
      },
      actors_filter_movie: {
        uk: 'Фільми',
        en: 'Movies',
        ru: 'Фильмы'
      },
      actors_filter_tv: {
        uk: 'Серіали',
        en: 'TV shows',
        ru: 'Сериалы'
      },
      actors_filter_years: {
        uk: 'Роки',
        en: 'Years',
        ru: 'Годы'
      },
      actors_filter_rating: {
        uk: 'Мінімальний рейтинг',
        en: 'Minimum rating',
        ru: 'Минимальный рейтинг'
      },
      actors_filter_lead: {
        uk: 'Тільки головні ролі',
        en: 'Leading roles only',
        ru: 'Только главные роли'
      },
      actors_filter_any: {
        uk: 'Будь-які',
        en: 'Any',
        ru: 'Любые'
      },
      actors_filter_yes: {
        uk: 'Так',
        en: 'Yes',
        ru: 'Да'
      },
      actors_filter_no: {
        uk: 'Ні',
        en: 'No',
        ru: 'Нет'
      },
      actors_seen: {
        uk: 'Бачили',
        en: 'Seen',
        ru: 'Видели'
      },
      actors_nothing: {
        uk: 'Нічого не знайдено',
        en: 'Nothing found',
        ru: 'Ничего не найдено'
      },
      actors_settings: {
        uk: 'Актори',
        en: 'Actors',
        ru: 'Актёры'
      },
      actors_server: {
        uk: 'Адреса сервера',
        en: 'Server address',
        ru: 'Адрес сервера'
      },
      actors_server_descr: {
        uk: 'Потрібна лише для Telegram-сповіщень і синхронізації',
        en: 'Needed only for Telegram notifications and sync',
        ru: 'Нужен только для Telegram-уведомлений и синхронизации'
      },
      actors_tg_connect: {
        uk: 'Підключити Telegram',
        en: 'Connect Telegram',
        ru: 'Подключить Telegram'
      },
      actors_tg_connected: {
        uk: 'Telegram підключено',
        en: 'Telegram connected',
        ru: 'Telegram подключён'
      },
      actors_tg_disconnect: {
        uk: 'Відключити Telegram на цьому пристрої',
        en: 'Disconnect Telegram on this device',
        ru: 'Отключить Telegram на этом устройстве'
      },
      actors_tg_scan: {
        uk: 'Відскануйте QR-код телефоном або відкрийте посилання',
        en: 'Scan the QR code with your phone or open the link',
        ru: 'Отсканируйте QR-код телефоном или откройте ссылку'
      },
      actors_tg_text: {
        uk: 'Бот надішле підтвердження, а це вікно закриється автоматично. Код діє 10 хвилин.',
        en: 'The bot will confirm and this window will close automatically. The code is valid for 10 minutes.',
        ru: 'Бот пришлёт подтверждение, а это окно закроется автоматически. Код действует 10 минут.'
      },
      actors_tg_code: {
        uk: 'Або надішліть боту цей код:',
        en: 'Or send this code to the bot:',
        ru: 'Или отправьте боту этот код:'
      },
      actors_tg_steps: {
        uk: '1. Відскануйте QR-код камерою телефона\n2. Відкриється бот @{bot} у Telegram — натисніть «Start»\n3. Якщо бот лише привітався — надішліть йому код нижче\n\nПісля підключення бот надсилатиме сповіщення про нові ролі, анонси, релізи й дні народження ваших акторів, а також підтверджуватиме кожну підписку.',
        en: '1. Scan the QR code with your phone camera\n2. The bot @{bot} opens in Telegram — press Start\n3. If the bot only says hello — send it the code below\n\nOnce connected, the bot will notify you about new roles, announcements, releases and birthdays of your actors, and confirm every subscription.',
        ru: '1. Отсканируйте QR-код камерой телефона\n2. Откроется бот @{bot} в Telegram — нажмите «Start»\n3. Если бот только поздоровался — отправьте ему код ниже\n\nПосле подключения бот будет присылать уведомления о новых ролях, анонсах, релизах и днях рождения ваших актёров, а также подтверждать каждую подписку.'
      },
      actors_tg_banner: {
        uk: 'Отримуйте сповіщення в Telegram про нові ролі, анонси й релізи ваших акторів',
        en: 'Get Telegram notifications about new roles, announcements and releases of your actors',
        ru: 'Получайте уведомления в Telegram о новых ролях, анонсах и релизах ваших актёров'
      },
      actors_tg_banner_on: {
        uk: 'Telegram підключено — сповіщення приходять у бот',
        en: 'Telegram connected — notifications go to the bot',
        ru: 'Telegram подключён — уведомления приходят в бот'
      },
      actors_tg_hint: {
        uk: 'Порада: підключіть Telegram (Налаштування → Актори), щоб бот повідомляв про нові ролі',
        en: 'Tip: connect Telegram (Settings → Actors) to get notified about new roles',
        ru: 'Совет: подключите Telegram (Настройки → Актёры), чтобы бот сообщал о новых ролях'
      },
      actors_tg_connect_descr: {
        uk: 'QR-код → бот у Telegram → сповіщення про нові ролі, анонси, релізи й дні народження',
        en: 'QR code → Telegram bot → notifications about new roles, announcements, releases and birthdays',
        ru: 'QR-код → бот в Telegram → уведомления о новых ролях, анонсах, релизах и днях рождения'
      },
      actors_bot_token: {
        uk: 'Токен Telegram-бота (без сервера)',
        en: 'Telegram bot token (no server)',
        ru: 'Токен Telegram-бота (без сервера)'
      },
      actors_bot_token_descr: {
        uk: 'Від @BotFather. Тоді ботом буде сама Lampa: сповіщення й команди працюють, поки Lampa відкрита. Токен зберігається лише на цьому пристрої',
        en: 'From @BotFather. Lampa itself becomes the bot: notifications and commands work while Lampa is open. The token is stored only on this device',
        ru: 'От @BotFather. Тогда ботом будет сама Lampa: уведомления и команды работают, пока Lampa открыта. Токен хранится только на этом устройстве'
      },
      actors_bot_token_bad: {
        uk: 'Невірний токен бота',
        en: 'Invalid bot token',
        ru: 'Неверный токен бота'
      },
      actors_tg_need_setup: {
        uk: 'Вкажіть токен бота або адресу сервера в Налаштування → Актори',
        en: 'Set the bot token or the server address in Settings → Actors',
        ru: 'Укажите токен бота или адрес сервера в Настройки → Актёры'
      },
      actors_sync_no_server: {
        uk: 'Синхронізація потрібна лише з сервером',
        en: 'Sync is only needed with a server',
        ru: 'Синхронизация нужна только с сервером'
      },
      actors_kind_new_work: {
        uk: '🎬 Нова робота',
        en: '🎬 New work',
        ru: '🎬 Новая работа'
      },
      actors_kind_announce: {
        uk: '📢 Анонс',
        en: '📢 Announced',
        ru: '📢 Анонс'
      },
      actors_kind_release: {
        uk: '🍿 Вже вийшло',
        en: '🍿 Out now',
        ru: '🍿 Уже вышло'
      },
      actors_kind_birthday: {
        uk: '🎂 День народження',
        en: '🎂 Birthday',
        ru: '🎂 День рождения'
      },
      actors_role: {
        uk: 'Роль',
        en: 'Role',
        ru: 'Роль'
      },
      actors_release_date: {
        uk: 'Дата релізу',
        en: 'Release date',
        ru: 'Дата релиза'
      },
      actors_bday_text: {
        uk: 'Сьогодні {name} святкує {age}-річчя! 🎉',
        en: 'Today {name} turns {age}! 🎉',
        ru: 'Сегодня {name} празднует {age}-летие! 🎉'
      },
      actors_bot_hello: {
        uk: '👋 Привіт! Я надсилаю сповіщення про нові ролі акторів з Lampa.\n\nЩоб підключити: Lampa → Мої актори → «Підключити Telegram», відскануйте QR-код або надішліть сюди код з екрана.',
        en: '👋 Hi! I send notifications about new roles of actors from Lampa.\n\nTo connect: Lampa → My actors → "Connect Telegram", scan the QR code or send the code shown on screen.',
        ru: '👋 Привет! Я присылаю уведомления о новых ролях актёров из Lampa.\n\nЧтобы подключить: Lampa → Мои актёры → «Подключить Telegram», отсканируйте QR-код или отправьте сюда код с экрана.'
      },
      actors_bot_linked: {
        uk: '✅ Lampa підключено!\n\nЯ надсилатиму:\n🎬 нові ролі з постером і рейтингом\n📢 анонси та 🍿 день релізу\n🎂 дні народження акторів\n🔔 підтвердження підписок\n\nПеревірка йде, поки Lampa відкрита на ТВ. /list — мої актори, /help — довідка.',
        en: '✅ Lampa connected!\n\nI will send:\n🎬 new roles with poster and rating\n📢 announcements and 🍿 release day\n🎂 actor birthdays\n🔔 subscription confirmations\n\nChecks run while Lampa is open on the TV. /list — my actors, /help — help.',
        ru: '✅ Lampa подключена!\n\nЯ буду присылать:\n🎬 новые роли с постером и рейтингом\n📢 анонсы и 🍿 день релиза\n🎂 дни рождения актёров\n🔔 подтверждения подписок\n\nПроверка идёт, пока Lampa открыта на ТВ. /list — мои актёры, /help — справка.'
      },
      actors_bot_help: {
        uk: 'Команди:\n/list — мої актори\n/stop — відключити сповіщення\n\nПідписки керуються в Lampa. Бот відповідає, поки Lampa відкрита на ТВ.',
        en: 'Commands:\n/list — my actors\n/stop — disable notifications\n\nSubscriptions are managed in Lampa. The bot replies while Lampa is open on the TV.',
        ru: 'Команды:\n/list — мои актёры\n/stop — отключить уведомления\n\nПодписки управляются в Lampa. Бот отвечает, пока Lampa открыта на ТВ.'
      },
      actors_bot_stopped: {
        uk: '🔕 Сповіщення вимкнено. Підключити знову: Lampa → Мої актори → «Підключити Telegram».',
        en: '🔕 Notifications disabled. To reconnect: Lampa → My actors → "Connect Telegram".',
        ru: '🔕 Уведомления отключены. Подключить снова: Lampa → Мои актёры → «Подключить Telegram».'
      },
      actors_bot_list_empty: {
        uk: 'У вас поки немає підписок. Підпишіться на акторів у Lampa.',
        en: 'No subscriptions yet. Follow actors in Lampa.',
        ru: 'У вас пока нет подписок. Подпишитесь на актёров в Lampa.'
      },
      actors_bot_list_title: {
        uk: '🎭 Ваші актори ({n}):',
        en: '🎭 Your actors ({n}):',
        ru: '🎭 Ваши актёры ({n}):'
      },
      actors_bot_sub: {
        uk: '🔔 Підписка: {name}\nПовідомлятиму про нові ролі, анонси й релізи.',
        en: '🔔 Following {name}\nI will notify you about new roles, announcements and releases.',
        ru: '🔔 Подписка: {name}\nБуду сообщать о новых ролях, анонсах и релизах.'
      },
      actors_bot_unsub: {
        uk: '🔕 Відписка: {name}',
        en: '🔕 Unfollowed {name}',
        ru: '🔕 Отписка: {name}'
      },
      actors_pin_title: {
        uk: 'Мої актори',
        en: 'My actors',
        ru: 'Мои актёры'
      },
      actors_pin_footer: {
        uk: 'Цей список веде Lampa — не відкріплюйте його: за ним перевіряються нові ролі.',
        en: 'Lampa keeps this list — do not unpin it: new roles are checked from it.',
        ru: 'Этот список ведёт Lampa — не открепляйте его: по нему проверяются новые роли.'
      },
      actors_notify_by: {
        uk: 'Хто надсилає сповіщення',
        en: 'Who sends notifications',
        ru: 'Кто отправляет уведомления'
      },
      actors_notify_by_descr: {
        uk: 'Lampa (ТВ) — поки Lampa відкрита. GitHub Actions — цілодобово, ТВ лише оновлює список і дзвіночок',
        en: 'Lampa (TV) — while Lampa is open. GitHub Actions — 24/7, the TV only updates the list and the bell',
        ru: 'Lampa (ТВ) — пока Lampa открыта. GitHub Actions — круглосуточно, ТВ только обновляет список и колокольчик'
      },
      actors_notify_by_tv: {
        uk: 'Lampa (ТВ)',
        en: 'Lampa (TV)',
        ru: 'Lampa (ТВ)'
      },
      actors_notify_by_github: {
        uk: 'GitHub Actions',
        en: 'GitHub Actions',
        ru: 'GitHub Actions'
      },
      actors_chat_id: {
        uk: 'Chat ID для GitHub',
        en: 'Chat ID for GitHub',
        ru: 'Chat ID для GitHub'
      },
      actors_chat_id_descr: {
        uk: 'З\'явиться після підключення Telegram',
        en: 'Appears after connecting Telegram',
        ru: 'Появится после подключения Telegram'
      },
      actors_tab_mine: {
        uk: 'Мої',
        en: 'Mine',
        ru: 'Мои'
      },
      actors_tab_top: {
        uk: 'Топ',
        en: 'Top',
        ru: 'Топ'
      },
      actors_tab_search: {
        uk: 'Пошук',
        en: 'Search',
        ru: 'Поиск'
      },
      actors_hub_hint: {
        uk: 'OK — сторінка актора · утримуйте OK — підписатися, улюблений, оцінка',
        en: 'OK — actor page · hold OK — follow, favorite, rate',
        ru: 'OK — страница актёра · удерживайте OK — подписаться, любимый, оценка'
      },
      actors_empty_hub: {
        uk: 'Тут будуть ваші актори. Знайдіть когось у Топі або через Пошук і підпишіться.',
        en: 'Your actors will be here. Find someone in Top or Search and follow them.',
        ru: 'Здесь будут ваши актёры. Найдите кого-нибудь в Топе или через Поиск и подпишитесь.'
      },
      actors_search_title: {
        uk: 'Пошук актора',
        en: 'Search actor',
        ru: 'Поиск актёра'
      },
      actors_search_placeholder: {
        uk: 'Натисніть, щоб ввести ім\'я актора',
        en: 'Press to type an actor name',
        ru: 'Нажмите, чтобы ввести имя актёра'
      },
      actors_lang: {
        uk: 'Мова плагіна',
        en: 'Plugin language',
        ru: 'Язык плагина'
      },
      actors_lang_auto: {
        uk: 'Як у Lampa',
        en: 'As in Lampa',
        ru: 'Как в Lampa'
      },
      actors_server_opt: {
        uk: 'Свій сервер (необов\'язково)',
        en: 'Own server (optional)',
        ru: 'Свой сервер (необязательно)'
      },
      actors_server_opt_descr: {
        uk: 'Залиште порожнім — працює бот @absolute_actor_bot. Нічого вводити не потрібно',
        en: 'Leave empty — the @absolute_actor_bot bot is used. Nothing to enter',
        ru: 'Оставьте пустым — работает бот @absolute_actor_bot. Ничего вводить не нужно'
      },
      actors_hide_ko: {
        uk: 'Приховати корейських і неперекладених азійських акторів у Топі',
        en: 'Hide Korean and untranslated Asian actors in Top',
        ru: 'Скрыть корейских и непереведённых азиатских актёров в Топе'
      },
      actors_hide_ko_descr: {
        uk: 'Актори, відомі переважно корейськими фільмами й серіалами. Пошук показує всіх',
        en: 'Actors known mostly for Korean films and series. Search shows everyone',
        ru: 'Актёры, известные в основном корейскими фильмами и сериалами. Поиск показывает всех'
      },
      actors_tg_expired: {
        uk: 'Код прострочено, спробуйте ще раз',
        en: 'Code expired, try again',
        ru: 'Код истёк, попробуйте ещё раз'
      },
      actors_tg_no_server: {
        uk: 'Спершу вкажіть адресу сервера',
        en: 'Set the server address first',
        ru: 'Сначала укажите адрес сервера'
      },
      actors_server_error: {
        uk: 'Сервер недоступний',
        en: 'Server unavailable',
        ru: 'Сервер недоступен'
      },
      actors_sync_now: {
        uk: 'Синхронізувати зараз',
        en: 'Sync now',
        ru: 'Синхронизировать сейчас'
      },
      actors_synced: {
        uk: 'Синхронізовано',
        en: 'Synced',
        ru: 'Синхронизировано'
      },
      actors_hide_cub: {
        uk: 'Приховати кнопку підписки CUB',
        en: 'Hide CUB subscribe button',
        ru: 'Скрыть кнопку подписки CUB'
      },
      actors_hide_cub_descr: {
        uk: 'Вбудована кнопка Lampa працює лише з CUB Premium',
        en: 'The built-in Lampa button requires CUB Premium',
        ru: 'Встроенная кнопка Lampa работает только с CUB Premium'
      },
      actors_birthday: {
        uk: 'Сповіщати про дні народження',
        en: 'Birthday notifications',
        ru: 'Уведомлять о днях рождения'
      },
      actors_main_rows: {
        uk: 'Блоки на головній',
        en: 'Rows on the home screen',
        ru: 'Блоки на главной'
      },
      actors_export: {
        uk: 'Експорт підписок (JSON)',
        en: 'Export subscriptions (JSON)',
        ru: 'Экспорт подписок (JSON)'
      },
      actors_export_done: {
        uk: 'JSON скопійовано в буфер обміну',
        en: 'JSON copied to clipboard',
        ru: 'JSON скопирован в буфер обмена'
      },
      actors_export_tg: {
        uk: 'Також надіслано в Telegram',
        en: 'Also sent to Telegram',
        ru: 'Также отправлено в Telegram'
      },
      actors_import: {
        uk: 'Імпорт підписок (JSON)',
        en: 'Import subscriptions (JSON)',
        ru: 'Импорт подписок (JSON)'
      },
      actors_import_done: {
        uk: 'Імпортовано підписок:',
        en: 'Subscriptions imported:',
        ru: 'Импортировано подписок:'
      },
      actors_import_error: {
        uk: 'Невірний JSON',
        en: 'Invalid JSON',
        ru: 'Неверный JSON'
      },
      actors_device: {
        uk: 'ID пристрою',
        en: 'Device ID',
        ru: 'ID устройства'
      },
      actors_row_family: {
        uk: 'Родина',
        en: 'Family',
        ru: 'Семья'
      },
      actors_rel_husband: {
        uk: 'Чоловік',
        en: 'Husband',
        ru: 'Муж'
      },
      actors_rel_wife: {
        uk: 'Дружина',
        en: 'Wife',
        ru: 'Жена'
      },
      actors_rel_spouse: {
        uk: 'Подружжя',
        en: 'Spouse',
        ru: 'Супруг(а)'
      },
      actors_rel_husband_ex: {
        uk: 'Колишній чоловік',
        en: 'Ex-husband',
        ru: 'Бывший муж'
      },
      actors_rel_wife_ex: {
        uk: 'Колишня дружина',
        en: 'Ex-wife',
        ru: 'Бывшая жена'
      },
      actors_rel_spouse_ex: {
        uk: 'Колишнє подружжя',
        en: 'Ex-spouse',
        ru: 'Бывший супруг'
      },
      actors_rel_partner_m: {
        uk: 'Партнер',
        en: 'Partner',
        ru: 'Партнёр'
      },
      actors_rel_partner_f: {
        uk: 'Партнерка',
        en: 'Partner',
        ru: 'Партнёрша'
      },
      actors_rel_partner_m_ex: {
        uk: 'Колишній партнер',
        en: 'Ex-partner',
        ru: 'Бывший партнёр'
      },
      actors_rel_partner_f_ex: {
        uk: 'Колишня партнерка',
        en: 'Ex-partner',
        ru: 'Бывшая партнёрша'
      },
      actors_rel_son: {
        uk: 'Син',
        en: 'Son',
        ru: 'Сын'
      },
      actors_rel_daughter: {
        uk: 'Донька',
        en: 'Daughter',
        ru: 'Дочь'
      },
      actors_rel_child: {
        uk: 'Дитина',
        en: 'Child',
        ru: 'Ребёнок'
      },
      actors_rel_father: {
        uk: 'Батько',
        en: 'Father',
        ru: 'Отец'
      },
      actors_rel_mother: {
        uk: 'Мати',
        en: 'Mother',
        ru: 'Мать'
      },
      actors_rel_brother: {
        uk: 'Брат',
        en: 'Brother',
        ru: 'Брат'
      },
      actors_rel_sister: {
        uk: 'Сестра',
        en: 'Sister',
        ru: 'Сестра'
      },
      actors_rel_sibling: {
        uk: 'Брат / сестра',
        en: 'Sibling',
        ru: 'Брат / сестра'
      },
      actors_rel_not_actor: {
        uk: 'Сторінки в TMDB немає',
        en: 'No TMDB page',
        ru: 'Страницы в TMDB нет'
      },
      actors_awards: {
        uk: 'Нагороди',
        en: 'Awards',
        ru: 'Награды'
      },
      actors_awards_none: {
        uk: 'Нагород у Wikidata не знайдено',
        en: 'No awards found in Wikidata',
        ru: 'Наград в Wikidata не найдено'
      },
      actors_height_cm: {
        uk: 'см',
        en: 'cm',
        ru: 'см'
      },
      actors_chrono: {
        uk: 'По роках',
        en: 'By year',
        ru: 'По годам'
      },
      actors_chrono_year: {
        uk: 'Рік',
        en: 'Year',
        ru: 'Год'
      },
      actors_chrono_all_years: {
        uk: 'Усі роки',
        en: 'All years',
        ru: 'Все годы'
      },
      actors_chrono_age: {
        uk: 'вік',
        en: 'age',
        ru: 'возраст'
      },
      actors_chrono_soon: {
        uk: 'Скоро',
        en: 'Coming soon',
        ru: 'Скоро'
      },
      actors_pick: {
        uk: 'Що подивитися',
        en: 'What to watch',
        ru: 'Что посмотреть'
      },
      actors_pick_title: {
        uk: 'Раджу подивитися',
        en: 'I suggest watching',
        ru: 'Советую посмотреть'
      },
      actors_pick_none: {
        uk: 'Ви вже бачили все найкраще з цим актором 👏',
        en: 'You have seen all the best with this actor 👏',
        ru: 'Вы уже видели всё лучшее с этим актёром 👏'
      },
      actors_pick_open: {
        uk: 'Відкрити',
        en: 'Open',
        ru: 'Открыть'
      },
      actors_pick_again: {
        uk: 'Інший варіант',
        en: 'Another one',
        ru: 'Другой вариант'
      },
      actors_debut: {
        uk: 'Дебют',
        en: 'Debut',
        ru: 'Дебют'
      },
      actors_wd_source: {
        uk: 'Дані: Wikidata',
        en: 'Data: Wikidata',
        ru: 'Данные: Wikidata'
      }
    };

    // Мова плагіна: за замовчуванням українська (незалежно від мови Lampa);
    // у налаштуваннях можна вибрати «як у Lampa», English чи російську
    function langCode() {
      return code();
    }
    function code() {
      if (!(window.Lampa && Lampa.Storage)) return 'uk';
      var own = Lampa.Storage.get('actors_lang', 'uk');
      if (own === 'uk' || own === 'en' || own === 'ru') return own;
      var c = Lampa.Storage.get('language', 'uk');
      return typeof c === 'string' && (c === 'en' || c === 'ru') ? c : 'uk';
    }
    function t(key) {
      var s = STRINGS[key];
      if (!s) return Lampa.Lang.translate(key);
      return s[code()] || s.uk || s.en || key;
    }
    function register() {
      Lampa.Lang.add(STRINGS);
    }

    // Мова TMDB з налаштувань Lampa (напр. 'uk', 'en', 'ru')
    function tmdbLang() {
      return Lampa.Storage.field('tmdb_lang') || code();
    }

    // Дрібні ES5-безпечні утиліти (без Object.assign, Array.find тощо)

    function now$1() {
      return new Date().getTime();
    }
    function uuid() {
      var d = now$1();
      return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
        var r = (d + Math.random() * 16) % 16 | 0;
        d = Math.floor(d / 16);
        return (c === 'x' ? r : r & 0x3 | 0x8).toString(16);
      });
    }
    function escape(str) {
      return String(str == null ? '' : str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }
    function year(credit) {
      var d = credit.release_date || credit.first_air_date || '';
      return d ? parseInt(d.slice(0, 4), 10) || 0 : 0;
    }
    function creditKey(credit) {
      return (credit.media_type || (credit.first_air_date || credit.name ? 'tv' : 'movie')) + ':' + credit.id;
    }
    function isArray(a) {
      return Object.prototype.toString.call(a) === '[object Array]';
    }

    // Локальне сховище підписок (Lampa.Storage). Працює без сервера.
    // Запис підписки:
    // { id, name, profile_path, known_for_department, added, updated, deleted, favorite, rating, new_count }
    // deleted=true — «надгробок» для синхронізації (last-write-wins за updated).

    var KEY_SUBS = 'actors_subs';
    var KEY_DEVICE = 'actors_device_id';
    var KEY_SNAP = 'actors_snapshots';
    var bus = Lampa.Subscribe();
    function read() {
      var list = Lampa.Storage.get(KEY_SUBS, '[]');
      return Object.prototype.toString.call(list) === '[object Array]' ? list : [];
    }
    function write(list, silent) {
      Lampa.Storage.set(KEY_SUBS, list);
      if (!silent) bus.send('change', {
        list: list
      });
    }
    function indexOf(list, id) {
      for (var i = 0; i < list.length; i++) if (list[i].id == id) return i;
      return -1;
    }
    function deviceId() {
      var id = Lampa.Storage.get(KEY_DEVICE, '');
      if (!id) {
        id = uuid();
        Lampa.Storage.set(KEY_DEVICE, id);
      }
      return id;
    }

    // Усі записи, включно з видаленими (для синхронізації)
    function raw() {
      return read();
    }

    // Активні підписки
    function list() {
      return read().filter(function (s) {
        return !s.deleted;
      });
    }
    function get$1(id) {
      var l = read(),
        i = indexOf(l, id);
      return i >= 0 && !l[i].deleted ? l[i] : null;
    }
    function isSubscribed(id) {
      return !!get$1(id);
    }
    function personFields(p) {
      return {
        id: parseInt(p.id, 10),
        name: p.name || p.original_name || '',
        profile_path: p.profile_path || '',
        known_for_department: p.known_for_department || 'Acting'
      };
    }
    function subscribe(person) {
      var l = read(),
        i = indexOf(l, person.id),
        t = now$1();
      var base = personFields(person);
      if (i >= 0) {
        var s = l[i];
        s.name = base.name || s.name;
        s.profile_path = base.profile_path || s.profile_path;
        if (s.deleted) {
          s.deleted = false;
          s.added = t;
          s.new_count = 0;
        }
        s.updated = t;
      } else {
        base.added = t;
        base.updated = t;
        base.deleted = false;
        base.favorite = false;
        base.rating = 0;
        base.new_count = 0;
        l.push(base);
      }
      write(l);
      bus.send('subscribe', {
        id: base.id
      });
    }
    function unsubscribe(id) {
      var l = read(),
        i = indexOf(l, id);
      if (i < 0) return;
      l[i].deleted = true;
      l[i].favorite = false;
      l[i].updated = now$1();
      write(l);
      bus.send('unsubscribe', {
        id: parseInt(id, 10)
      });
    }
    function toggle(person) {
      if (isSubscribed(person.id)) {
        unsubscribe(person.id);
        return false;
      }
      subscribe(person);
      return true;
    }

    // Улюблений актор — лише один. Якщо ще не підписані — підписуємо.
    function setFavorite(person, value) {
      if (value && !isSubscribed(person.id)) subscribe(person);
      var l = read(),
        t = now$1();
      for (var i = 0; i < l.length; i++) {
        var on = value && l[i].id == person.id;
        if (l[i].favorite !== on) {
          l[i].favorite = on;
          l[i].updated = t;
        }
      }
      write(l);
    }
    function getFavorite() {
      var l = list();
      for (var i = 0; i < l.length; i++) if (l[i].favorite) return l[i];
      return null;
    }
    function setRating(person, rating) {
      if (!isSubscribed(person.id)) subscribe(person);
      var l = read(),
        i = indexOf(l, person.id);
      l[i].rating = Math.max(0, Math.min(10, parseInt(rating, 10) || 0));
      l[i].updated = now$1();
      write(l);
    }
    function setNewCount(id, count) {
      var l = read(),
        i = indexOf(l, id);
      if (i < 0 || l[i].new_count === count) return;
      l[i].new_count = count;
      write(l, true);
    }

    // Злиття з сервером / імпорт: last-write-wins по updated
    function merge(remote) {
      var l = read(),
        changed = false;
      for (var r = 0; r < remote.length; r++) {
        var item = remote[r];
        if (!item || !item.id) continue;
        var i = indexOf(l, item.id);
        if (i < 0) {
          l.push({
            id: parseInt(item.id, 10),
            name: item.name || '',
            profile_path: item.profile_path || '',
            known_for_department: item.known_for_department || 'Acting',
            added: item.added || now$1(),
            updated: item.updated || now$1(),
            deleted: !!item.deleted,
            favorite: !!item.favorite,
            rating: item.rating || 0,
            new_count: 0
          });
          changed = true;
        } else if ((item.updated || 0) > (l[i].updated || 0)) {
          var keep = l[i].new_count || 0;
          l[i].name = item.name || l[i].name;
          l[i].profile_path = item.profile_path || l[i].profile_path;
          l[i].added = item.added || l[i].added;
          l[i].updated = item.updated;
          l[i].deleted = !!item.deleted;
          l[i].favorite = !!item.favorite;
          l[i].rating = item.rating || 0;
          l[i].new_count = keep;
          changed = true;
        }
      }
      // гарантуємо одного улюбленого: лишаємо найсвіжішого
      var favs = l.filter(function (s) {
        return s.favorite && !s.deleted;
      });
      if (favs.length > 1) {
        favs.sort(function (a, b) {
          return b.updated - a.updated;
        });
        for (var f = 1; f < favs.length; f++) favs[f].favorite = false;
      }
      if (changed) write(l);
      return changed;
    }

    // Сортування для розділу «Мої актори». Улюблений завжди перший.
    function sorted(mode) {
      var l = list().slice();
      l.sort(function (a, b) {
        if (a.favorite !== b.favorite) return a.favorite ? -1 : 1;
        if (mode === 'name') return (a.name || '').localeCompare(b.name || '');
        if (mode === 'new') return (b.new_count || 0) - (a.new_count || 0) || b.added - a.added;
        if (mode === 'rating') return (b.rating || 0) - (a.rating || 0) || (a.name || '').localeCompare(b.name || '');
        return b.added - a.added;
      });
      return l;
    }

    // Знімки фільмографій для локального підрахунку «нових робіт»
    function snapshots() {
      var s = Lampa.Storage.get(KEY_SNAP, '{}');
      return s && typeof s === 'object' ? s : {};
    }
    function saveSnapshot(id, keys) {
      var s = snapshots();
      s[id] = {
        keys: keys,
        time: now$1()
      };
      Lampa.Storage.set(KEY_SNAP, s);
    }

    // Меню дій над актором (Lampa.Select): підписка, улюблений, оцінка + розширення.

    var extra = [];

    // Додаткові пункти меню (статистика, фільмографія, спільні фільми — етап d)
    function addAction(builder) {
      extra.push(builder);
    }
    function restore(name) {
      return function () {
        Lampa.Controller.toggle(name || 'content');
      };
    }
    function notifyToggle(person, subscribed) {
      Lampa.Noty.show(t(subscribed ? 'actors_subscribed' : 'actors_unsubscribed') + ' ' + person.name);
    }
    function openRating(person, onDone) {
      var back = Lampa.Controller.enabled().name;
      var cur = (get$1(person.id) || {}).rating || 0;
      var items = [{
        title: t('actors_rate_none'),
        value: 0,
        selected: cur === 0
      }];
      for (var i = 10; i >= 1; i--) items.push({
        title: i + ' / 10',
        value: i,
        selected: cur === i
      });
      Lampa.Select.show({
        title: t('actors_rate') + ': ' + person.name,
        items: items,
        onSelect: function onSelect(item) {
          setRating(person, item.value);
          restore(back)();
          if (onDone) onDone();
        },
        onBack: restore(back)
      });
    }

    // opts: { onChange, hideOpen }
    function openActions(person, opts) {
      opts = opts || {};
      var back = Lampa.Controller.enabled().name;
      var sub = get$1(person.id);
      var items = [];
      if (!opts.hideOpen) {
        items.push({
          title: t('actors_open'),
          run: function run() {
            Lampa.Router.call('actor', {
              id: person.id,
              name: person.name,
              known_for_department: person.known_for_department || 'Acting'
            });
          }
        });
      }
      items.push({
        title: t(sub ? 'actors_unsubscribe' : 'actors_subscribe'),
        run: function run() {
          var on = toggle(person);
          notifyToggle(person, on);
        }
      });
      items.push({
        title: t(sub && sub.favorite ? 'actors_favorite_unset' : 'actors_favorite_set'),
        run: function run() {
          setFavorite(person, !(sub && sub.favorite));
        }
      });
      items.push({
        title: t('actors_rate') + (sub && sub.rating ? ': ' + sub.rating + '/10' : ''),
        submenu: true,
        run: function run() {
          openRating(person, opts.onChange);
        }
      });
      for (var i = 0; i < extra.length; i++) {
        var it = extra[i](person);
        if (it) items.push(it);
      }
      Lampa.Select.show({
        title: person.name,
        items: items,
        onSelect: function onSelect(item) {
          restore(back)();
          item.run();
          if (!item.submenu && opts.onChange) opts.onChange();
        },
        onBack: restore(back)
      });
    }

    // Кнопки «Підписатися/Відписатися» і «Дії» на сторінці актора.
    // Сторінка актора (src/components/person.js) будує перший рядок з модулем Event,
    // тому Lampa.Listener отримує подію 'line'; у e.line.person — екземпляр Person,
    // його html містить .person-start__bottom з нативними кнопками.

    var BELL = '<svg width="25" height="30" viewBox="0 0 25 30" fill="none" xmlns="http://www.w3.org/2000/svg">' + '<path d="M6.01892 24C6.27423 27.3562 9.07836 30 12.5 30C15.9216 30 18.7257 27.3562 18.981 24H15.9645C15.7219 25.6961 14.2632 27 12.5 27C10.7367 27 9.27804 25.6961 9.03542 24H6.01892Z" fill="currentColor"/>' + '<path class="actors-bell-fill" d="M3.81972 14.5957V10.2679C3.81972 5.41336 7.7181 1.5 12.5 1.5C17.2819 1.5 21.1803 5.41336 21.1803 10.2679V14.5957C21.1803 15.8462 21.5399 17.0709 22.2168 18.1213L23.0727 19.4494C24.2077 21.2106 22.9392 23.5 20.9098 23.5H4.09021C2.06084 23.5 0.792282 21.2106 1.9273 19.4494L2.78317 18.1213C3.46012 17.0709 3.81972 15.8462 3.81972 14.5957Z" stroke="currentColor" stroke-width="2.5" fill="transparent"/>' + '</svg>';
    var DOTS = '<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><circle cx="5" cy="12" r="2.4"/><circle cx="12" cy="12" r="2.4"/><circle cx="19" cy="12" r="2.4"/></svg>';
    function personData(p) {
      return {
        id: p.id,
        name: p.name,
        profile_path: p.profile_path,
        known_for_department: p.known_for_department
      };
    }
    function paint(button, id) {
      var sub = get$1(id);
      button.find('span').text(t(sub ? 'actors_unsubscribe' : 'actors_subscribe'));
      button.find('.actors-bell-fill').attr('fill', sub ? 'currentColor' : 'transparent');
      button.toggleClass('actors-sub--active', !!sub);
    }
    function inject(line) {
      var personInstance = line.person;
      if (!personInstance || !personInstance.data || !personInstance.render) return;
      var root = personInstance.render();
      var bottom = root.find('.person-start__bottom');
      if (!bottom.length || bottom.find('.button--actors-sub').length) return;
      var person = personData(personInstance.data);
      var sub = $('<div class="full-start__button selector button--actors-sub">' + BELL + '<span></span></div>');
      var more = $('<div class="full-start__button selector button--actors-more">' + DOTS + '<span>' + t('actors_actions') + '</span></div>');
      paint(sub, person.id);
      sub.on('hover:enter', function () {
        var on = toggle(person);
        paint(sub, person.id);
        notifyToggle(person, on);
      });
      sub.on('hover:long', function () {
        openActions(person, {
          hideOpen: true,
          onChange: function onChange() {
            paint(sub, person.id);
          }
        });
      });
      more.on('hover:enter', function () {
        openActions(person, {
          hideOpen: true,
          onChange: function onChange() {
            paint(sub, person.id);
          }
        });
      });

      // Рядок (items/line/base.js) повертає фокус на line.last — оновлюємо його,
      // щоб після закриття меню фокус лишався на нашій кнопці
      sub.add(more).on('hover:focus hover:enter hover:hover', function (e) {
        line.last = e.target;
      });

      // вставляємо перед нативною CUB-кнопкою (якщо вона є), інакше в кінець
      var native = bottom.find('.button--subscribe');
      if (native.length && Lampa.Storage.field('actors_hide_cub')) native.addClass('hide');
      if (native.length) native.before(sub);else bottom.append(sub);
      sub.after(more);

      // оновлюємо при зміні підписки з інших місць (бот, синхронізація)
      var onChange = function onChange() {
        paint(sub, person.id);
      };
      bus.follow('change', onChange);
      root.on('remove', function () {
        bus.remove('change', onChange);
      });
      personInstance.__actors_unfollow = function () {
        bus.remove('change', onChange);
      };
    }
    function init$a() {
      Lampa.Listener.follow('line', function (e) {
        if (!e.line || !e.line.person) return;
        if (e.type === 'append' || e.type === 'visible' || e.type === 'toggle') inject(e.line);
        if (e.type === 'destroy' && e.line.person.__actors_unfollow) e.line.person.__actors_unfollow();
      });
    }

    // Список акторів у картці фільму (src/components/full/persons.js).
    // Подія 'full' type='start' приходить ДО побудови рядків, тож ми додаємо в
    // e.data.persons.cast[i].params.emit власні обробники. Utils.extendItemsParams
    // не перезаписує наявні ключі, а модуль Callback у Person викликає onLong.
    //  • утримання OK на акторі → меню дій (підписка, улюблений, оцінка…)
    //  • бейдж-дзвіночок на підписаних акторах

    function mark(el, id) {
      var sub = get$1(id);
      el.toggleClass('actors-person--subscribed', !!sub);
      el.toggleClass('actors-person--favorite', !!(sub && sub.favorite));
    }
    function decorate(list) {
      if (!list || !list.length) return;
      for (var i = 0; i < list.length; i++) {
        (function (item) {
          if (!item || !item.id) return;
          item.params = item.params || {};
          item.params.emit = item.params.emit || {};
          if (item.params.emit.__actors) return;
          item.params.emit.__actors = true;
          var el = null;
          var onChange = function onChange() {
            if (el) mark(el, item.id);
          };
          item.params.emit.onCreate = function () {
            el = $(this.html);
            el.append('<div class="actors-person__bell">&#128276;</div>');
            mark(el, item.id);
            bus.follow('change', onChange);
          };
          item.params.emit.onLong = function () {
            openActions({
              id: item.id,
              name: item.name,
              profile_path: item.profile_path,
              known_for_department: item.known_for_department
            });
          };
          item.params.emit.onDestroy = function () {
            bus.remove('change', onChange);
          };
        })(list[i]);
      }
    }
    function init$9() {
      Lampa.Listener.follow('full', function (e) {
        if (e.type !== 'start' || !e.data || !e.data.persons) return;
        decorate(e.data.persons.cast);
        if (e.data.persons.crew) decorate(e.data.persons.crew.filter(function (m) {
          return m.job === 'Director';
        }));
      });
    }

    // TMDB через вбудований механізм Lampa (ключ, мова tmdb_lang, проксі — усе робить Lampa).
    // Lampa.Api.sources.tmdb.get(method, params, ok, err, cache)

    function source() {
      return Lampa.Api.sources.tmdb;
    }
    function get(method, params, ok, err, cacheMinutes) {
      source().get(method, params || {}, ok, err || function () {}, cacheMinutes ? {
        life: cacheMinutes
      } : false);
    }

    // Фільмографія як акторa: масив cast з media_type, order, character
    function credits(personId, ok, err) {
      get('person/' + personId + '/combined_credits', {}, function (json) {
        var cast = json && json.cast || [];
        // прибираємо дублікати (одна робота може бути кілька разів з різними ролями)
        var seen = {},
          out = [];
        for (var i = 0; i < cast.length; i++) {
          var c = cast[i];
          if (!c || !c.id || c.adult) continue;
          var k = creditKey(c);
          if (seen[k]) continue;
          seen[k] = true;
          out.push(c);
        }
        ok(out);
      }, err, 60 * 3);
    }
    function person(personId, ok, err) {
      get('person/' + personId, {}, ok, err, 60 * 24);
    }

    // period: 'day' | 'week' | 'popular'
    // Корейський актор: відомий здебільшого корейськими роботами (original_language 'ko')
    // або ім'я написане хангилем. Налаштування «Приховати корейських акторів у Топі».
    function isKorean(p) {
      if (/[가-힯ᄀ-ᇿ]/.test((p.name || '') + (p.original_name || ''))) return true;
      var kf = p.known_for || [];
      if (!kf.length) return false;
      var ko = 0;
      for (var i = 0; i < kf.length; i++) if (kf[i] && kf[i].original_language === 'ko') ko++;
      return ko * 2 >= kf.length;
    }

    // Ім'я лише азійськими письменами (ієрогліфи/кана/хангиль), без латиниці й кирилиці —
    // у трендах це переважно неперекладений нішевий (часто дорослий) японський контент
    function untranslatedAsian(p) {
      var n = p.name || '';
      return /[぀-ヿ一-鿿가-힯]/.test(n) && !/[A-Za-zЀ-ӿ]/.test(n);
    }
    function topPeople(period, page, ok, err) {
      var method = period === 'popular' ? 'person/popular' : 'trending/person/' + period;
      get(method, {
        page: page || 1
      }, function (json) {
        var hideKo = Lampa.Storage.field('actors_hide_ko') !== false;
        ok({
          results: (json && json.results || []).filter(function (p) {
            if (p.adult) return false;
            if (!p.profile_path && !(p.known_for && p.known_for.length)) return false; // порожні записи
            return !(hideKo && (isKorean(p) || untranslatedAsian(p)));
          }),
          total_pages: json && json.total_pages || 1
        });
      }, err, 60);
    }

    // Акторський склад роботи (для «Часто знімається з»). Серіали — aggregate_credits (усі сезони).
    function castOf(credit, ok, err) {
      var tv = credit.media_type === 'tv';
      var method = (tv ? 'tv/' : 'movie/') + credit.id + (tv ? '/aggregate_credits' : '/credits');
      get(method, {}, function (json) {
        var cast = (json && json.cast || []).map(function (p) {
          return {
            id: p.id,
            name: p.name,
            profile_path: p.profile_path,
            order: p.order,
            popularity: p.popularity,
            known_for_department: p.known_for_department,
            character: p.character || p.roles && p.roles[0] && p.roles[0].character || ''
          };
        });
        ok(cast);
      }, err, 60 * 24 * 7);
    }

    // Пошук актора за ім'ям
    function searchPeople(query, ok, err) {
      get('search/person', {
        query: encodeURIComponent(query),
        include_adult: 'false'
      }, function (json) {
        ok((json && json.results || []).filter(function (p) {
          return !p.adult && (p.known_for_department === 'Acting' || p.profile_path);
        }));
      }, err, 60);
    }

    // Чисті функції над фільмографією: статистика, фільтри, спільні роботи.
    function today$2() {
      return new Date().toISOString().slice(0, 10);
    }
    function dateOf$5(c) {
      return c.release_date || c.first_air_date || '';
    }

    // Шум: ток-шоу, новини, реаліті, «грає самого себе», архівні кадри (як на сервері)
    var NOISE_GENRES = [10763, 10764, 10767];
    var SELF_RE = /^(self|himself|herself|themselves|себе|сам|сама)(\s|,|\(|-|$)|archive footage|архівн/i;
    function isNoise(c) {
      var g = c.genre_ids || [];
      for (var i = 0; i < g.length; i++) if (NOISE_GENRES.indexOf(g[i]) >= 0) return true;
      return SELF_RE.test(c.character || '');
    }

    // Рейтинг TMDB рахуємо лише для робіт з достатньою кількістю голосів
    var MIN_VOTES = 30;
    function stats(all, seenFn) {
      var cast = all.filter(function (c) {
        return !isNoise(c);
      });
      var t = today$2();
      var out = {
        works: cast.length,
        movies: 0,
        tv: 0,
        avg: 0,
        best: null,
        latest: null,
        from: 0,
        to: 0,
        seen: 0
      };
      var sum = 0,
        n = 0;
      for (var i = 0; i < cast.length; i++) {
        var c = cast[i];
        if (c.media_type === 'tv') out.tv++;else out.movies++;
        if (seenFn && seenFn(c)) out.seen++;
        if (c.vote_count >= MIN_VOTES && c.vote_average > 0) {
          sum += c.vote_average;
          n++;
          if (c.media_type !== 'tv' && (!out.best || c.vote_average > out.best.vote_average)) out.best = c;
        }
        var d = dateOf$5(c);
        if (d && d <= t) {
          if (!out.latest || d > dateOf$5(out.latest)) out.latest = c;
          var y = year(c);
          if (y) {
            if (!out.from || y < out.from) out.from = y;
            if (y > out.to) out.to = y;
          }
        }
      }
      out.avg = n ? Math.round(sum / n * 10) / 10 : 0;
      return out;
    }

    // filter: { type: 'all'|'movie'|'tv', from: number|0, to: number|0, minRating: number, lead: boolean }
    var LEAD_ORDER = 3; // order 0..2 — головні ролі

    function applyFilter(cast, f) {
      return cast.filter(function (c) {
        if (f.type && f.type !== 'all' && c.media_type !== f.type) return false;
        var y = year(c);
        if (f.from && (!y || y < f.from)) return false;
        if (f.to && (!y || y > f.to)) return false;
        if (f.minRating && !(c.vote_average >= f.minRating)) return false;
        // «грає себе» / архівні кадри — не роль, навіть якщо order = 0
        if (f.lead && (!(typeof c.order === 'number' && c.order < LEAD_ORDER) || isNoise(c))) return false;
        return true;
      }).sort(function (a, b) {
        var da = dateOf$5(a),
          db = dateOf$5(b);
        if (!da && db) return -1; // анонси без дати — вгорі
        if (da && !db) return 1;
        return da < db ? 1 : da > db ? -1 : 0;
      });
    }
    function common(castA, castB) {
      var map = {};
      for (var i = 0; i < castA.length; i++) map[creditKey(castA[i])] = castA[i];
      var out = [];
      for (var j = 0; j < castB.length; j++) {
        var a = map[creditKey(castB[j])];
        // ток-шоу, документалки «про себе», архівні кадри — не спільна робота
        if (a && !isNoise(a) && !isNoise(castB[j])) out.push({
          credit: a,
          roleA: a.character || '',
          roleB: castB[j].character || ''
        });
      }
      out.sort(function (x, y) {
        return dateOf$5(x.credit) < dateOf$5(y.credit) ? 1 : -1;
      });
      return out;
    }
    function yearRange(cast) {
      var min = 0,
        max = 0;
      for (var i = 0; i < cast.length; i++) {
        var y = year(cast[i]);
        if (!y) continue;
        if (!min || y < min) min = y;
        if (y > max) max = y;
      }
      return {
        min: min,
        max: max
      };
    }

    // «Часто знімається з»: works = [{ credit, cast: [{ id, name, profile_path, order, popularity }] }]
    // Рахуємо лише помітні ролі (order < maxOrder), щоб масовка не потрапляла в рейтинг.
    function rankCostars(selfId, works, opts) {
      opts = opts || {};
      var maxOrder = opts.maxOrder || 15;
      var minCount = opts.minCount || 2;
      var limit = opts.limit || 15;
      var byId = {};
      for (var i = 0; i < works.length; i++) {
        var w = works[i];
        var seenHere = {};
        var cast = w.cast || [];
        for (var j = 0; j < cast.length; j++) {
          var p = cast[j];
          if (!p || !p.id || p.id == selfId || seenHere[p.id]) continue;
          if (typeof p.order === 'number' && p.order >= maxOrder) continue;
          if (isNoise(p)) continue;
          seenHere[p.id] = true;
          var e = byId[p.id];
          if (!e) {
            e = byId[p.id] = {
              person: {
                id: p.id,
                name: p.name,
                profile_path: p.profile_path,
                known_for_department: p.known_for_department || 'Acting'
              },
              count: 0,
              popularity: p.popularity || 0,
              works: []
            };
          }
          e.count++;
          e.works.push(w.credit.title || w.credit.name || '');
        }
      }
      var list = [];
      for (var k in byId) if (byId[k].count >= minCount) list.push(byId[k]);
      list.sort(function (a, b) {
        return b.count - a.count || b.popularity - a.popularity;
      });
      return list.slice(0, limit);
    }

    // Перевірка фільмографій на самому ТВ (без сервера): лічильник «нових робіт» і події для
    // сповіщень (дзвіночок Lampa та Telegram напряму). Перший знімок після підписки — мовчки.

    var INTERVAL = 1000 * 60 * 60 * 4; // поки Lampa відкрита — раз на 4 години
    var KEY_LAST = 'actors_local_check';
    var MAX_AGE_DAYS = 365; // роботи, які TMDB додав заднім числом, — без сповіщення
    var running = false;
    function dateOf$4(c) {
      return c.release_date || c.first_air_date || '';
    }
    function daysBetween(a, b) {
      return Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 86400000);
    }

    /**
     * Чиста функція: попередній знімок + фільмографія → новий знімок і події.
     * Знімок: { base: [ключі], fresh: [нові ключі], upcoming: { ключ: 'YYYY-MM-DD' | '' } }
     * Події: { kind: 'new_work' | 'announce' | 'release', credit }
     */
    function applyCheck(prev, cast, today, maxAgeDays) {
      var maxAge = MAX_AGE_DAYS ;
      var clean = cast.filter(function (c) {
        return !isNoise(c);
      });
      var i, c, k, d;
      if (!prev || !prev.base) {
        var up0 = {};
        for (i = 0; i < clean.length; i++) {
          d = dateOf$4(clean[i]);
          if (!d || d > today) up0[creditKey(clean[i])] = d;
        }
        return {
          snap: {
            base: cast.map(creditKey),
            fresh: [],
            upcoming: up0
          },
          events: []
        };
      }
      var known = {};
      for (i = 0; i < prev.base.length; i++) known[prev.base[i]] = true;
      for (i = 0; i < (prev.fresh || []).length; i++) known[prev.fresh[i]] = true;
      var fresh = (prev.fresh || []).slice();
      var upcoming = {};
      for (k in prev.upcoming || {}) upcoming[k] = prev.upcoming[k];
      var events = [];
      for (i = 0; i < clean.length; i++) {
        c = clean[i];
        k = creditKey(c);
        d = dateOf$4(c);
        if (!known[k]) {
          known[k] = true;
          fresh.push(k);
          if (d && d <= today) {
            if (daysBetween(d, today) <= maxAge) events.push({
              kind: 'new_work',
              credit: c
            });
          } else {
            upcoming[k] = d;
            events.push({
              kind: 'announce',
              credit: c
            });
          }
        } else if (upcoming.hasOwnProperty(k)) {
          if (d && d <= today) {
            delete upcoming[k];
            events.push({
              kind: 'release',
              credit: c
            });
          } else {
            upcoming[k] = d; // дату могли перенести
          }
        }
      }
      return {
        snap: {
          base: prev.base,
          fresh: fresh,
          upcoming: upcoming
        },
        events: events
      };
    }
    function today$1() {
      return new Date().toISOString().slice(0, 10);
    }
    function checkOne(sub, done) {
      credits(sub.id, function (cast) {
        var snaps = snapshots();
        var res = applyCheck(snaps[sub.id] && snaps[sub.id].keys, cast, today$1());
        saveSnapshot(sub.id, res.snap);
        setNewCount(sub.id, res.snap.fresh.length);
        for (var i = 0; i < res.events.length; i++) {
          bus.send('actor_event', {
            kind: res.events[i].kind,
            person: sub,
            credit: res.events[i].credit
          });
        }
        checkBirthday(sub, done);
      }, done);
    }

    // День народження: подія раз на рік (дублі відсікає notify за id)
    function checkBirthday(sub, done) {
      person(sub.id, function (p) {
        var t = today$1();
        if (p && p.birthday && !p.deathday && p.birthday.slice(5) === t.slice(5)) {
          bus.send('actor_event', {
            kind: 'birthday',
            person: sub,
            details: p,
            year: t.slice(0, 4)
          });
        }
        done();
      }, done);
    }

    // Скинути лічильник нових робіт (коли користувач відкрив сторінку актора)
    function markSeen(id) {
      var snaps = snapshots();
      var s = snaps[id] && snaps[id].keys;
      if (!s || !s.fresh || !s.fresh.length) return;
      saveSnapshot(id, {
        base: s.base.concat(s.fresh),
        fresh: [],
        upcoming: s.upcoming || {}
      });
      setNewCount(id, 0);
      bus.send('change', {});
    }
    function run(force) {
      if (running) return;
      var last = Lampa.Storage.get(KEY_LAST, 0);
      if (now$1() - last < INTERVAL) return;
      running = true;
      var queue = list().slice();
      var _next = function next() {
        var sub = queue.shift();
        if (!sub) {
          running = false;
          Lampa.Storage.set(KEY_LAST, now$1());
          bus.send('change', {});
          return;
        }
        // невелика пауза між запитами, щоб не навантажувати TMDB з ТВ
        setTimeout(function () {
          checkOne(sub, _next);
        }, 400);
      };
      _next();
    }
    function init$8() {
      // новий підписник: одразу знімаємо базовий знімок (мовчки)
      bus.follow('subscribe', function (e) {
        var sub = get$1(e.id);
        saveSnapshot(e.id, null);
        if (sub) {
          credits(sub.id, function (cast) {
            var res = applyCheck(null, cast, today$1());
            saveSnapshot(sub.id, res.snap);
            setNewCount(sub.id, 0);
          }, function () {});
        }
      });
      Lampa.Listener.follow('activity', function (e) {
        if (e.type === 'start' && (e.component === 'actor' || e.component === 'actors_native_actor') && e.object && e.object.id) markSeen(e.object.id);
      });
      setTimeout(function () {
        run();
      }, 15000);
      // поки Lampa відкрита — періодично
      setInterval(function () {
        run();
      }, 1000 * 60 * 30);
    }

    // REST-клієнт до власного сервера. Працює через Lampa.Reguest (jQuery ajax).
    var KEY_SERVER = 'actors_server';
    var KEY_TOKEN$1 = 'actors_token';

    // Сервер бота @absolute_actor_bot (Cloudflare Worker). Токен бота зберігається лише там —
    // у плагіні його немає. Своє значення можна вписати в налаштуваннях (для власного сервера).
    var DEFAULT_SERVER = 'https://lampa-actors.historylampic.workers.dev';
    function base() {
      var s = String(Lampa.Storage.get(KEY_SERVER, '') || '').trim() || DEFAULT_SERVER;
      if (s && !/^https?:\/\//i.test(s)) s = 'https://' + s;
      return s.replace(/\/+$/, '');
    }
    function token$1() {
      return Lampa.Storage.get(KEY_TOKEN$1, '') || '';
    }
    function setToken(t) {
      Lampa.Storage.set(KEY_TOKEN$1, t || '');
    }
    function configured$1() {
      return !!base();
    }
    function linked$2() {
      return !!(base() && token$1());
    }

    // method: GET | POST | PUT | DELETE
    function request(method, path, body, ok, err) {
      var url = base();
      if (!url) {
        if (err) err({
          status: 0,
          decode_error: 'no server'
        });
        return;
      }
      var net = new Lampa.Reguest();
      var headers = {
        'X-Device-Id': deviceId()
      };
      if (token$1()) headers.Authorization = 'Bearer ' + token$1();
      var post = false;
      if (body !== null && body !== undefined) {
        post = JSON.stringify(body);
        headers['Content-Type'] = 'application/json';
      }
      net.timeout(15000);
      net.silent(url + path, function (json) {
        if (ok) ok(json);
      }, function (xhr) {
        if (xhr && xhr.status === 401 && token$1()) {
          setToken('');
          Lampa.Listener.send('actors_unlinked', {});
        }
        if (err) err(xhr || {});
      }, post, {
        type: method,
        headers: headers
      });
    }

    // Синхронізація підписок із сервером (last-write-wins за полем updated).
    // Без прив'язки до Telegram нічого не робить — плагін працює локально.
    var timer = null;
    var applying = false;
    var busy$1 = false;
    var again = false;
    function now(done) {
      if (!linked$2()) {
        if (done) done(false);
        return;
      }
      if (busy$1) {
        again = true;
        if (done) done(false);
        return;
      }
      busy$1 = true;
      request('PUT', '/subscriptions', {
        items: raw()
      }, function (json) {
        applying = true;
        try {
          if (json && json.items) merge(json.items);
        } finally {
          applying = false;
        }
        Lampa.Storage.set('actors_last_sync', new Date().getTime());
        finish(true, done);
      }, function () {
        finish(false, done);
      });
    }
    function finish(ok, done) {
      busy$1 = false;
      if (done) done(ok);
      if (again) {
        again = false;
        schedule$1(1000);
      }
    }
    function schedule$1(delay) {
      clearTimeout(timer);
      timer = setTimeout(function () {
        now();
      }, delay || 2000);
    }
    function init$7() {
      bus.follow('change', function () {
        if (!applying) schedule$1(2000);
      });
      // періодично підтягуємо зміни з бота (/unsubscribe) та інших пристроїв
      setInterval(function () {
        now();
      }, 1000 * 60 * 20);
      setTimeout(function () {
        now();
      }, 5000);
    }

    // Telegram-бот без сервера: Lampa на ТВ сама звертається до Telegram Bot API
    // (api.telegram.org дозволяє запити з браузера: Access-Control-Allow-Origin: *).
    // Токен вводиться в налаштуваннях і зберігається лише на цьому пристрої.
    // Бот «живий», поки Lampa відкрита: отримує команди (getUpdates) і надсилає сповіщення.

    var KEY_TOKEN = 'actors_bot_token';
    var KEY_CHAT = 'actors_bot_chat';
    var KEY_OFFSET = 'actors_bot_offset';
    var KEY_USER = 'actors_bot_username';
    var POLL_IDLE = 20000; // звичайне опитування команд
    var POLL_FAST = 3000; // поки відкрите вікно підключення
    var pollTimer = null;
    var polling = false;
    var pendingCode = null; // код, що чекає на /start <code>
    var onLinked = null;
    var conflictUntil = 0;
    function token() {
      return String(Lampa.Storage.get(KEY_TOKEN, '') || '').trim();
    }
    function configured() {
      return /^\d+:[A-Za-z0-9_-]{20,}$/.test(token());
    }
    function chatId() {
      return Lampa.Storage.get(KEY_CHAT, '') || '';
    }
    function linked$1() {
      return configured() && !!chatId();
    }

    // Виклик Bot API: POST JSON (content-type дозволено CORS-правилами Telegram)
    function api$1(method, params, ok, err) {
      if (!configured()) {
        if (err) err({
          description: 'no token'
        });
        return;
      }
      var xhr = new XMLHttpRequest();
      xhr.open('POST', 'https://api.telegram.org/bot' + token() + '/' + method, true);
      xhr.setRequestHeader('Content-Type', 'application/json');
      xhr.timeout = 20000;
      xhr.onload = function () {
        var json = null;
        try {
          json = JSON.parse(xhr.responseText);
        } catch (e) {}
        if (json && json.ok) {
          if (ok) ok(json.result);
        } else if (err) err(json || {
          error_code: xhr.status,
          description: 'HTTP ' + xhr.status
        });
      };
      xhr.onerror = xhr.ontimeout = function () {
        if (err) err({
          description: 'network'
        });
      };
      xhr.send(JSON.stringify(params || {}));
    }
    function send(text, done) {
      if (!linked$1()) return done && done(false);
      api$1('sendMessage', {
        chat_id: chatId(),
        text: text,
        parse_mode: 'HTML',
        link_preview_options: {
          is_disabled: true
        }
      }, function () {
        if (done) done(true);
      }, function () {
        if (done) done(false);
      });
    }
    function sendPhoto(photo, caption, done) {
      if (!linked$1()) return done && done(false);
      api$1('sendPhoto', {
        chat_id: chatId(),
        photo: photo,
        caption: caption,
        parse_mode: 'HTML'
      }, function () {
        if (done) done(true);
      }, function () {
        send(caption, done);
      }); // постер не завантажився — шлемо текстом
    }
    function esc$1(s) {
      return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }
    function randomCode() {
      var a = '23456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz',
        s = '';
      for (var i = 0; i < 10; i++) s += a.charAt(Math.floor(Math.random() * a.length));
      return s;
    }

    // ---------- команди ----------

    function listText() {
      var subs = sorted('name');
      if (!subs.length) return t('actors_bot_list_empty');
      var lines = subs.map(function (s, i) {
        return i + 1 + '. ' + (s.favorite ? '⭐ ' : '') + '<a href="https://www.themoviedb.org/person/' + s.id + '">' + esc$1(s.name) + '</a>' + (s.rating ? ' — ' + s.rating + '/10' : '');
      });
      return t('actors_bot_list_title').replace('{n}', subs.length) + '\n\n' + lines.join('\n');
    }
    function reply(chat, text) {
      api$1('sendMessage', {
        chat_id: chat,
        text: text,
        parse_mode: 'HTML',
        link_preview_options: {
          is_disabled: true
        }
      });
    }
    function handle(update) {
      var msg = update.message;
      if (!msg || !msg.chat || msg.chat.type !== 'private' || !msg.text) return;
      var text = msg.text.trim();
      var parts = text.split(/\s+/);
      var cmd = parts[0].toLowerCase().replace(/@.*$/, '');
      var arg = parts[1] || '';
      var chat = msg.chat.id;

      // підключення: /start <код> або просто код
      var code = cmd === '/start' || cmd === '/link' ? arg : text.indexOf('/') === 0 ? '' : text;
      if (pendingCode && code && code === pendingCode) {
        Lampa.Storage.set(KEY_CHAT, chat);
        pendingCode = null;
        reply(chat, t('actors_bot_linked'));
        syncPinned();
        if (onLinked) onLinked();
        onLinked = null;
        return;
      }

      // решта команд — лише від підключеного чату
      if (String(chat) !== String(chatId())) {
        if (cmd === '/start') reply(chat, t('actors_bot_hello'));
        return;
      }
      if (cmd === '/start' || cmd === '/help') reply(chat, t('actors_bot_help'));else if (cmd === '/list') reply(chat, listText());else if (cmd === '/stop') {
        reply(chat, t('actors_bot_stopped'));
        Lampa.Storage.set(KEY_CHAT, '');
      }
    }
    function poll() {
      clearTimeout(pollTimer);
      if (!configured() || polling) return schedule();
      if (new Date().getTime() < conflictUntil) return schedule();
      polling = true;
      api$1('getUpdates', {
        offset: Lampa.Storage.get(KEY_OFFSET, 0) || 0,
        timeout: 0,
        allowed_updates: ['message']
      }, function (updates) {
        polling = false;
        for (var i = 0; i < updates.length; i++) {
          Lampa.Storage.set(KEY_OFFSET, updates[i].update_id + 1);
          try {
            handle(updates[i]);
          } catch (e) {}
        }
        schedule();
      }, function (e) {
        polling = false;
        // 409: бот уже опитується деінде (сервер) — не заважаємо, пробуємо пізніше
        if (e && e.error_code === 409) conflictUntil = new Date().getTime() + 5 * 60 * 1000;
        schedule();
      });
    }
    function schedule() {
      clearTimeout(pollTimer);
      if (!configured()) return;
      pollTimer = setTimeout(poll, pendingCode ? POLL_FAST : POLL_IDLE);
    }

    // ---------- підключення ----------

    /** Починає підключення: повертає { code, deep_link, bot } або помилку через err */
    function startLink(ok, err, linkedCb) {
      api$1('getMe', {}, function (me) {
        Lampa.Storage.set(KEY_USER, me.username || '');
        pendingCode = randomCode();
        onLinked = linkedCb;
        poll();
        ok({
          code: pendingCode,
          bot: me.username,
          deep_link: 'https://t.me/' + me.username + '?start=' + pendingCode
        });
      }, err);
    }
    function cancelLink() {
      pendingCode = null;
      onLinked = null;
      schedule();
    }
    function unlink() {
      Lampa.Storage.set(KEY_CHAT, '');
      Lampa.Storage.set(KEY_PIN, '');
    }

    // ---------- закріплений список «📌 Мої актори» (його читає GitHub Actions) ----------

    var KEY_PIN = 'actors_bot_pin';
    var PIN_MARKER = '#lampa_actors';
    var pinTimer = null;

    // Текст + text_link-посилання на TMDB (ідентифікатори акторів беруться з них)
    function buildPinned(subs) {
      var text = '📌 ' + t('actors_pin_title') + ' (' + subs.length + ') ' + PIN_MARKER + '\n';
      var entities = [];
      for (var i = 0; i < subs.length; i++) {
        var name = String(subs[i].name || '#' + subs[i].id);
        text += '• ';
        entities.push({
          type: 'text_link',
          offset: text.length,
          length: name.length,
          url: 'https://www.themoviedb.org/person/' + subs[i].id
        });
        text += name + (subs[i].favorite ? ' ⭐' : '') + '\n';
      }
      text += '\n' + t('actors_pin_footer');
      return {
        text: text,
        entities: entities
      };
    }
    function pinNew(msg) {
      api$1('sendMessage', {
        chat_id: chatId(),
        text: msg.text,
        entities: msg.entities,
        disable_notification: true,
        link_preview_options: {
          is_disabled: true
        }
      }, function (m) {
        if (!m || !m.message_id) return;
        Lampa.Storage.set(KEY_PIN, m.message_id);
        api$1('pinChatMessage', {
          chat_id: chatId(),
          message_id: m.message_id,
          disable_notification: true
        });
      });
    }
    function syncPinned() {
      if (!linked$1()) return;
      var msg = buildPinned(sorted('name'));
      var id = Lampa.Storage.get(KEY_PIN, '');
      if (!id) return pinNew(msg);
      api$1('editMessageText', {
        chat_id: chatId(),
        message_id: id,
        text: msg.text,
        entities: msg.entities,
        link_preview_options: {
          is_disabled: true
        }
      }, function () {}, function (e) {
        var d = e && e.description || '';
        if (d.indexOf('not modified') >= 0) return;
        // повідомлення видалили — створюємо нове й закріплюємо
        pinNew(msg);
      });
    }
    function schedulePinned() {
      clearTimeout(pinTimer);
      pinTimer = setTimeout(syncPinned, 5000);
    }
    function init$6() {
      if (configured()) setTimeout(poll, 5000);
      // список у Telegram завжди актуальний: при старті та після кожної зміни підписок
      if (linked$1()) setTimeout(syncPinned, 8000);
      bus.follow('change', function () {
        if (linked$1()) schedulePinned();
      });
      Lampa.Storage.listener.follow('change', function (e) {
        if (e.name === KEY_TOKEN) {
          Lampa.Storage.set(KEY_CHAT, '');
          Lampa.Storage.set(KEY_OFFSET, 0);
          schedule();
        }
      });
    }

    // «Підключити Telegram»: отримуємо одноразовий код, показуємо QR і deep-link,
    // опитуємо /link/status, поки бот не прийме /start <code>.

    var POLL_MS = 3000;
    function open(onDone) {
      var back = Lampa.Controller.enabled().name;

      // режим без сервера: бот працює прямо в Lampa (токен вписано в налаштуваннях)
      if (!configured$1() && configured()) {
        var view = null;
        startLink(function (res) {
          res.direct = true;
          res.expires_at = new Date().getTime() + 10 * 60 * 1000;
          view = show(res, back, onDone);
        }, function (e) {
          Lampa.Noty.show(t('actors_bot_token_bad') + (e && e.description ? ' (' + e.description + ')' : ''));
        }, function () {
          if (view) view.linked();
        });
        return;
      }
      if (!configured$1()) {
        Lampa.Noty.show(t('actors_tg_need_setup'));
        return;
      }
      request('POST', '/link/code', {
        device_id: deviceId(),
        lang: tmdbLang()
      }, function (res) {
        show(res, back, onDone);
      }, function () {
        Lampa.Noty.show(t('actors_server_error'));
      });
    }
    function show(res, back, onDone) {
      var html = Lampa.Template.get('modal_qr', {
        title: t('actors_tg_connect'),
        text: t('actors_tg_text'),
        qr_text: t('actors_tg_scan')
      });
      var link = res.deep_link;
      var closed = false;
      var timer = null;

      // покрокова інструкція замість короткого тексту
      var steps = t('actors_tg_steps').replace('{bot}', res.bot || 'bot').split('\n');
      var box = $('<div class="actors-tg-steps"></div>');
      steps.forEach(function (line) {
        box.append($('<div></div>').text(line));
      });
      html.find('.account-modal-split__text').empty().append(box);
      html.find('.account-modal-split__info').append('<div class="actors-tg-link">' + escape(link) + '</div>' +
      // запасний шлях: деякі клієнти Telegram не передають параметр /start — код можна надіслати боту текстом
      '<div class="actors-tg-code-hint">' + escape(t('actors_tg_code')) + '</div>' + '<div class="actors-tg-code">' + escape(res.code) + '</div>');

      // Як у core/account/device.js opener(): на ТВ посилання не відкрити — лише QR
      var opener = null;
      if (!Lampa.Platform.tv()) {
        if (Lampa.Platform.is('android')) {
          if (typeof AndroidJS !== 'undefined' && typeof AndroidJS.openBrowser === 'function') opener = function opener(l) {
            Lampa.Android.openBrowser(l);
          };
        } else if (typeof window.open === 'function') {
          opener = function opener(l) {
            window.open(l, '_blank');
          };
        }
      }
      if (opener) {
        var openBtn = $('<div class="simple-button simple-button--inline selector account-modal-split__open"></div>').text('Telegram @' + (res.bot || 'bot'));
        openBtn.on('hover:enter', function () {
          opener(link);
        });
        html.find('.account-modal-split__info').append(openBtn);
      }

      // QR показуємо завжди (на ТВ і на десктопі): його сканують телефоном
      if (Lampa.Platform.tv()) html.addClass('layer--' + (Lampa.Platform.mouse() ? 'wheight' : 'height'));
      Lampa.Utils.qrcode(link, html.find('.account-modal-split__qr-code'), function () {
        html.find('.account-modal-split__qr').addClass('hide');
      });
      function close() {
        if (closed) return;
        closed = true;
        clearTimeout(timer);
        if (res.direct) cancelLink();
        Lampa.Modal.close();
        Lampa.Controller.toggle(back);
      }
      function poll() {
        if (closed) return;
        if (new Date().getTime() > res.expires_at) {
          Lampa.Noty.show(t('actors_tg_expired'));
          return close();
        }
        // без сервера: підключення ловить сам tg_direct (getUpdates), тут лише стежимо за таймаутом
        if (res.direct) {
          timer = setTimeout(poll, POLL_MS);
          return;
        }
        request('GET', '/link/status?code=' + encodeURIComponent(res.code) + '&secret=' + encodeURIComponent(res.poll_secret), null, function (st) {
          if (closed) return;
          if (st && st.status === 'linked' && st.token) {
            setToken(st.token);
            close();
            Lampa.Noty.show(t('actors_tg_connected'));
            now();
            if (onDone) onDone(true);
          } else if (st && st.status === 'expired') {
            Lampa.Noty.show(t('actors_tg_expired'));
            close();
          } else {
            timer = setTimeout(poll, POLL_MS);
          }
        }, function () {
          timer = setTimeout(poll, POLL_MS * 2);
        });
      }
      Lampa.Modal.open({
        title: '',
        html: html,
        size: Lampa.Platform.tv() ? 'full' : 'medium',
        scroll: {
          nopadding: true
        },
        onBack: close
      });
      timer = setTimeout(poll, POLL_MS);
      return {
        // викликає tg_direct, коли бот отримав правильний код
        linked: function linked() {
          if (closed) return;
          closed = true;
          clearTimeout(timer);
          Lampa.Modal.close();
          Lampa.Controller.toggle(back);
          Lampa.Noty.show(t('actors_tg_connected'));
          if (onDone) onDone(true);
        }
      };
    }

    /** Telegram підключено (через сервер або напряму) */
    function linked() {
      return linked$2() || !configured$1() && linked$1();
    }

    /** Можна підключати: є сервер або токен бота */
    function available() {
      return configured$1() || configured();
    }

    // Розділ налаштувань «Актори» (Lampa.SettingsApi)
    var COMPONENT = 'actors';
    var extraParams = [];

    // Етап d додає експорт/імпорт тощо
    function addParams(fn) {
      extraParams.push(fn);
    }
    function backToSettings() {
      Lampa.Controller.toggle('settings_component');
    }
    function reopen() {
      // перебудувати сторінку налаштувань, щоб оновити статуси
      Lampa.Settings.create(COMPONENT);
    }
    function init$5(icon) {
      Lampa.SettingsApi.addComponent({
        component: COMPONENT,
        name: t('actors_settings') + ' · v4',
        icon: icon
      });
      Lampa.SettingsApi.addParam({
        component: COMPONENT,
        param: {
          name: 'actors_lang',
          type: 'select',
          values: {
            uk: 'Українська',
            en: 'English',
            ru: 'Русский',
            auto: t('actors_lang_auto')
          },
          default: 'uk'
        },
        field: {
          name: t('actors_lang')
        },
        onChange: function onChange() {
          reopen();
        }
      });
      Lampa.SettingsApi.addParam({
        component: COMPONENT,
        param: {
          name: 'actors_server',
          type: 'input',
          placeholder: 'https://actors.example.com',
          values: '',
          default: ''
        },
        field: {
          name: t('actors_server_opt'),
          description: t('actors_server_opt_descr')
        },
        onChange: function onChange() {
          setToken('');
          reopen();
        }
      });
      Lampa.SettingsApi.addParam({
        component: COMPONENT,
        param: {
          name: 'actors_tg',
          type: 'button'
        },
        field: {
          name: t('actors_tg_connect'),
          description: t('actors_tg_connect_descr')
        },
        onRender: function onRender(item) {
          if (linked()) {
            item.find('.settings-param__name').text(t('actors_tg_connected') + ' ✓');
            item.find('.settings-param__descr').text(t('actors_tg_disconnect'));
          }
        },
        onChange: function onChange() {
          if (linked()) {
            Lampa.Select.show({
              title: t('actors_tg_connected'),
              items: [{
                title: t('actors_tg_disconnect'),
                unlink: true
              }, {
                title: t('actors_tg_connect'),
                relink: true
              }],
              onSelect: function onSelect(it) {
                if (it.unlink) {
                  if (linked$2()) {
                    request('POST', '/link/unlink', {}, function () {}, function () {});
                    setToken('');
                  } else {
                    send(t('actors_bot_stopped'));
                    unlink();
                  }
                  reopen();
                } else {
                  backToSettings();
                  open(reopen);
                }
              },
              onBack: backToSettings
            });
          } else {
            open(reopen);
          }
        }
      });
      Lampa.SettingsApi.addParam({
        component: COMPONENT,
        param: {
          name: 'actors_sync',
          type: 'button'
        },
        field: {
          name: t('actors_sync_now')
        },
        onChange: function onChange() {
          if (!linked$2()) return Lampa.Noty.show(t('actors_sync_no_server'));
          now(function (ok) {
            Lampa.Noty.show(ok ? t('actors_synced') : t('actors_server_error'));
          });
        }
      });
      Lampa.SettingsApi.addParam({
        component: COMPONENT,
        param: {
          name: 'actors_birthday',
          type: 'trigger',
          default: true
        },
        field: {
          name: t('actors_birthday')
        },
        onChange: function onChange() {
          if (linked$2()) request('PUT', '/settings', {
            birthdays: !!Lampa.Storage.field('actors_birthday')
          });
        }
      });
      Lampa.SettingsApi.addParam({
        component: COMPONENT,
        param: {
          name: 'actors_hide_ko',
          type: 'trigger',
          default: true
        },
        field: {
          name: t('actors_hide_ko'),
          description: t('actors_hide_ko_descr')
        }
      });
      Lampa.SettingsApi.addParam({
        component: COMPONENT,
        param: {
          name: 'actors_own_page',
          type: 'trigger',
          default: true
        },
        field: {
          name: t('actors_own_page'),
          description: t('actors_own_page_descr')
        }
      });
      Lampa.SettingsApi.addParam({
        component: COMPONENT,
        param: {
          name: 'actors_hide_cub',
          type: 'trigger',
          default: false
        },
        field: {
          name: t('actors_hide_cub'),
          description: t('actors_hide_cub_descr')
        }
      });
      for (var i = 0; i < extraParams.length; i++) extraParams[i](COMPONENT);
      Lampa.SettingsApi.addParam({
        component: COMPONENT,
        param: {
          name: 'actors_device_info',
          type: 'button'
        },
        field: {
          name: t('actors_device'),
          description: deviceId()
        },
        onChange: function onChange() {
          Lampa.Utils.copyTextToClipboard(deviceId(), function () {
            Lampa.Noty.show(deviceId());
          }, function () {});
        }
      });
      Lampa.Listener.follow('actors_unlinked', function () {
        Lampa.Noty.show(t('actors_server_error') + ' (401)');
      });
    }

    // Базовий екран: скрол + панель кнопок + контролер пульта.
    // Повна навігація стрілками/OK/Back через Lampa.Controller і глобальний Navigator.

    function createScreen(component, object) {
      var scroll = new Lampa.Scroll({
        mask: true,
        over: true,
        step: 250
      });
      // висота = екран мінус шапка (layer--wheight), інакше скрол розтягується на весь вміст і не гортається
      scroll.minus();
      var root = $('<div class="actors-screen"></div>');
      var toolbar = $('<div class="actors-toolbar"></div>');
      var body = $('<div class="actors-body"></div>');
      var last = null;
      var _alive = true;
      root.append(toolbar).append(body);
      scroll.append(root);

      // Navigator переходить лише на елементи, що стоять точно над/під поточним.
      // Якщо таких немає (напр. крайня ліва картка під кнопками, зсунутими вправо) — шукаємо
      // найближчий елемент у сусідньому ряду самі. dir: -1 вгору, 1 вниз.
      function jump(dir) {
        var cur = last && document.body.contains(last) ? last : root.find('.selector.focus')[0];
        if (!cur) return false;
        var c = cur.getBoundingClientRect();
        var cx = c.left + c.width / 2;
        var best = null,
          bestRow = 0,
          bestDx = 0;
        root.find('.selector').each(function () {
          if (this === cur) return;
          var r = this.getBoundingClientRect();
          if (!r.width || !r.height) return;
          var dy = dir < 0 ? c.top - r.bottom : r.top - c.bottom;
          if (dy < -2) return; // не в тому напрямку
          var row = Math.round(dir < 0 ? -r.bottom : r.top);
          var dx = Math.abs(r.left + r.width / 2 - cx);
          if (!best || row < bestRow || row === bestRow && dx < bestDx) {
            best = this;
            bestRow = row;
            bestDx = dx;
          }
        });
        if (!best) return false;
        Lampa.Controller.collectionFocus(best, scroll.render());
        return true;
      }
      var screen = {
        scroll: scroll,
        root: root,
        toolbar: toolbar,
        body: body,
        network: new Lampa.Reguest(),
        alive: function alive() {
          return _alive;
        },
        // Кнопка панелі інструментів (сортування, фільтри, вкладки)
        button: function button(title, onEnter, extraClass) {
          var b = $('<div class="actors-btn selector ' + (extraClass || '') + '">' + escape(title) + '</div>');
          b.on('hover:enter', onEnter);
          screen.focusable(b);
          toolbar.append(b);
          return b;
        },
        // Реєструє елемент як фокусований з прокруткою до нього
        focusable: function focusable(el) {
          el.on('hover:focus', function () {
            last = el[0];
            scroll.update(el, true);
          });
          return el;
        },
        // наступний refresh() поставить фокус на цей елемент
        setLast: function setLast(el) {
          last = el && el[0] ? el[0] : el;
        },
        // фокус не скидаємо: refresh() сам перейде на перший елемент, якщо попередній зник
        clear: function clear() {
          body.empty();
        },
        empty: function empty(text) {
          body.empty().append('<div class="actors-empty">' + escape(text) + '</div>');
        },
        // Перезібрати колекцію фокуса (після перерендеру)
        refresh: function refresh() {
          // елемент, на якому був фокус, могли перемалювати — тоді фокус на перший
          if (last && !document.body.contains(last)) last = null;
          if (Lampa.Controller.enabled().name === 'content') {
            Lampa.Controller.collectionSet(scroll.render());
            Lampa.Controller.collectionFocus(last || false, scroll.render());
          }
        },
        start: function start() {
          Lampa.Controller.add('content', {
            toggle: function toggle() {
              Lampa.Controller.collectionSet(scroll.render());
              Lampa.Controller.collectionFocus(last || false, scroll.render());
            },
            left: function left() {
              if (Navigator.canmove('left')) Navigator.move('left');else Lampa.Controller.toggle('menu');
            },
            right: function right() {
              Navigator.move('right');
            },
            up: function up() {
              if (Navigator.canmove('up')) Navigator.move('up');else if (!jump(-1)) Lampa.Controller.toggle('head');
            },
            down: function down() {
              if (Navigator.canmove('down')) Navigator.move('down');else jump(1);
            },
            back: function back() {
              Lampa.Activity.backward();
            }
          });
          Lampa.Controller.toggle('content');
        },
        destroy: function destroy() {
          _alive = false;
          screen.network.clear();
          scroll.destroy();
          root.remove();
        }
      };

      // Контракт Lampa-компонента
      component.render = function () {
        return scroll.render();
      };
      component.start = function () {
        screen.start();
      };
      component.pause = function () {};
      component.stop = function () {};
      component.destroy = function () {
        screen.destroy();
      };
      return screen;
    }

    // Плитка актора
    function actorTile(person, opts) {
      opts = opts || {};
      var img = person.profile_path ? Lampa.Api.img(person.profile_path, 'w276_and_h350_face') : './img/actor.svg';
      var html = $('<div class="actors-tile selector">' + '<div class="actors-tile__photo"><img src="./img/img_load.svg" /></div>' + '<div class="actors-tile__name">' + (opts.rank ? opts.rank + '. ' : '') + escape(person.name) + '</div>' + '<div class="actors-tile__sub">' + escape(opts.sub || '') + '</div>' + '</div>');
      if (person.favorite) html.addClass('actors-tile--favorite').append('<div class="actors-badge actors-badge--fav">&#9733;</div>');
      if (person.new_count) html.append('<div class="actors-badge actors-badge--new">+' + person.new_count + '</div>');
      if (opts.subscribed) html.addClass('actors-tile--subscribed');
      var image = html.find('img');
      image.on('load', function () {
        html.addClass('actors-tile--loaded');
      });
      image.on('error', function () {
        image.attr('src', './img/actor.svg');
      });
      image.attr('src', img);
      return html;
    }

    // Плитка фільму/серіалу
    function workTile(credit, opts) {
      opts = opts || {};
      var title = credit.title || credit.name || '';
      var y = (credit.release_date || credit.first_air_date || '').slice(0, 4);
      var html = $('<div class="actors-work selector">' + '<div class="actors-work__poster"><img src="./img/img_load.svg" /></div>' + '<div class="actors-work__title">' + escape(title) + '</div>' + '<div class="actors-work__meta">' + escape([y, opts.role || credit.character || ''].filter(Boolean).join(' · ')) + '</div>' + '</div>');
      if (credit.vote_average) html.append('<div class="actors-badge actors-badge--vote">' + Math.round(credit.vote_average * 10) / 10 + '</div>');
      if (opts.seen) html.addClass('actors-work--seen').append('<div class="actors-badge actors-badge--seen">&#10003; ' + escape(opts.seenText || '') + '</div>');
      if (opts.label) html.append('<div class="actors-badge actors-badge--label">' + escape(opts.label) + '</div>');
      var image = html.find('img');
      image.on('error', function () {
        image.attr('src', './img/img_broken.svg');
      });
      image.attr('src', credit.poster_path ? Lampa.Api.img(credit.poster_path, 'w300') : './img/img_broken.svg');
      html.on('hover:enter', function () {
        Lampa.Router.call('full', {
          id: credit.id,
          name: credit.name,
          original_name: credit.original_name || (credit.media_type === 'tv' ? credit.name || ' ' : undefined),
          title: credit.title,
          original_title: credit.original_title,
          poster_path: credit.poster_path,
          source: 'tmdb'
        });
      });
      return html;
    }

    // «Мої актори» — головний екран плагіна з вкладками:
    //   ⭐ Мої   — підписки (сортування, улюблений першим, банер Telegram)
    //   🔥 Топ   — популярні актори одразу (тренд дня / тижня / популярні)
    //   🔍 Пошук — пошук актора за ім'ям (клавіатура Lampa)
    // OK на актора — його сторінка, утримання OK — меню (підписка, улюблений, оцінка…).

    var KEY_SORT = 'actors_sort';
    var KEY_TAB$1 = 'actors_hub_tab';
    var KEY_PERIOD = 'actors_top_tab';
    var KEY_QUERY = 'actors_search_query';
    var extraButtons = [];

    // Додаткові кнопки на вкладці «Мої» (напр. «Спільні фільми»)
    function addToolbarButton(builder) {
      extraButtons.push(builder);
    }
    function MyActors(object) {
      var self = this;
      var screen = createScreen(this);
      var tab = object.tab || Lampa.Storage.get(KEY_TAB$1, 'mine');
      var tabs = {};
      var timer;
      screen.root.addClass('actors-hub');

      // ---------- спільне ----------

      function openPerson(p) {
        Lampa.Router.call('actor', {
          id: p.id,
          name: p.name,
          known_for_department: p.known_for_department || 'Acting'
        });
      }
      function personTile(p, opts) {
        opts = opts || {};
        var sub = get$1(p.id);
        var el = actorTile(sub || p, opts);
        if (sub) el.append('<div class="actors-badge actors-badge--sub">✓</div>');
        el.on('hover:enter', function () {
          openPerson(p);
        });
        el.on('hover:long', function () {
          openActions(sub || p, {
            onChange: redraw
          });
        });
        screen.focusable(el);
        return el;
      }
      function hint() {
        return $('<div class="actors-hint"></div>').text(t('actors_hub_hint'));
      }
      function chip(title, active, onEnter) {
        var b = $('<div class="actors-chip-btn selector"></div>').text(title).toggleClass('actors-chip-btn--active', !!active);
        b.on('hover:enter', onEnter);
        screen.focusable(b);
        return b;
      }
      function setTab(name) {
        tab = name;
        Lampa.Storage.set(KEY_TAB$1, tab);
        for (var k in tabs) tabs[k].toggleClass('actors-tab--active', k === tab);
        redraw();
        if (tab === 'search' && !Lampa.Storage.get(KEY_QUERY, '')) setTimeout(askQuery, 200);
      }

      // ---------- ⭐ Мої ----------

      function banner() {
        if (linked()) {
          return $('<div class="actors-tg-banner actors-tg-banner--on"></div>').text('✅ ' + t('actors_tg_banner_on'));
        }
        var b = $('<div class="actors-tg-banner selector"><div class="actors-tg-banner__text"></div><div class="actors-tg-banner__btn"></div></div>');
        b.find('.actors-tg-banner__text').text('🔔 ' + t('actors_tg_banner'));
        b.find('.actors-tg-banner__btn').text(t('actors_tg_connect'));
        b.on('hover:enter', function () {
          if (!available()) return Lampa.Noty.show(t('actors_tg_need_setup'));
          open(redraw);
        });
        screen.focusable(b);
        return b;
      }
      function drawMine() {
        var mode = Lampa.Storage.get(KEY_SORT, 'date');
        screen.body.append(banner());
        var bar = $('<div class="actors-chips"></div>');
        ['date', 'name', 'new', 'rating'].forEach(function (m) {
          bar.append(chip(t('actors_sort_' + m), m === mode, function () {
            Lampa.Storage.set(KEY_SORT, m);
            redraw();
          }));
        });
        extraButtons.forEach(function (b) {
          var def = b();
          if (def) bar.append(chip(def.title, false, def.onEnter));
        });
        screen.body.append(bar);
        var subs = sorted(mode);
        if (!subs.length) {
          var empty = $('<div class="actors-empty-box"></div>');
          empty.append($('<div class="actors-empty"></div>').text(t('actors_empty_hub')));
          empty.append(chip('🔥 ' + t('actors_tab_top'), false, function () {
            setTab('top');
          }));
          empty.append(chip('🔍 ' + t('actors_tab_search'), false, function () {
            setTab('search');
          }));
          screen.body.append(empty);
          return;
        }
        var grid = $('<div class="actors-grid"></div>');
        subs.forEach(function (s) {
          var sub = [];
          if (s.rating) sub.push(s.rating + '/10');
          if (s.new_count) sub.push('+' + s.new_count + ' ' + t('actors_new_works'));
          var el = actorTile(s, {
            sub: sub.join(' · ')
          });
          el.on('hover:enter', function () {
            openPerson(s);
          });
          el.on('hover:long', function () {
            openActions(s, {
              onChange: redraw
            });
          });
          screen.focusable(el);
          grid.append(el);
        });
        screen.body.append(grid);
        screen.body.append(hint());
      }

      // ---------- 🔥 Топ ----------

      var topPage = 1;
      var shown = 0;
      function drawTop() {
        var period = Lampa.Storage.get(KEY_PERIOD, 'week');
        if (period === 'mine') period = 'week';
        var bar = $('<div class="actors-chips"></div>');
        ['day', 'week', 'popular'].forEach(function (p) {
          bar.append(chip(t('actors_top_' + p), p === period, function () {
            Lampa.Storage.set(KEY_PERIOD, p);
            topPage = 1;
            redraw();
          }));
        });
        screen.body.append(bar);
        var grid = $('<div class="actors-grid"></div>');
        var more = null;
        screen.body.append(grid);
        screen.body.append(hint());
        function load() {
          self.activity.loader(true);
          topPeople(period, topPage, function (data) {
            if (!screen.alive() || tab !== 'top') return;
            self.activity.loader(false);
            if (topPage === 1) shown = 0;
            data.results.forEach(function (p, i) {
              var known = (p.known_for || []).slice(0, 2).map(function (w) {
                return w.title || w.name;
              }).join(', ');
              var el = personTile(p, {
                rank: ++shown,
                sub: known
              }); // номери без пропусків після фільтра
              if (i === 0 && topPage > 1) screen.setLast(el);
              grid.append(el);
            });
            if (more) more.remove();
            more = null;
            if (topPage < Math.min(data.total_pages, 25)) {
              more = chip(t('actors_more'), false, function () {
                topPage++;
                load();
              });
              more.addClass('actors-more');
              grid.after(more);
            }
            screen.refresh();
          }, function () {
            self.activity.loader(false);
            grid.append($('<div class="actors-empty"></div>').text(t('actors_nothing')));
          });
        }
        load();
      }

      // ---------- 🔍 Пошук ----------

      function askQuery() {
        Lampa.Input.edit({
          title: t('actors_search_title'),
          value: Lampa.Storage.get(KEY_QUERY, ''),
          free: true,
          nosave: true
        }, function (value) {
          Lampa.Controller.toggle('content');
          value = (value || '').trim();
          if (value === Lampa.Storage.get(KEY_QUERY, '')) return;
          Lampa.Storage.set(KEY_QUERY, value);
          if (tab === 'search') redraw();
        });
      }
      function drawSearch() {
        var q = Lampa.Storage.get(KEY_QUERY, '');
        var box = $('<div class="actors-search selector"><span class="actors-search__ico">🔍</span><span class="actors-search__text"></span></div>');
        box.find('.actors-search__text').text(q || t('actors_search_placeholder'));
        box.toggleClass('actors-search--empty', !q);
        box.on('hover:enter', askQuery);
        screen.focusable(box);
        screen.body.append(box);
        if (!q) return;
        var grid = $('<div class="actors-grid"></div>');
        screen.body.append(grid);
        self.activity.loader(true);
        searchPeople(q, function (list) {
          if (!screen.alive() || tab !== 'search') return;
          self.activity.loader(false);
          if (!list.length) {
            grid.append($('<div class="actors-empty"></div>').text(t('actors_nothing')));
            return screen.refresh();
          }
          list.forEach(function (p) {
            var known = (p.known_for || []).slice(0, 2).map(function (w) {
              return w.title || w.name;
            }).join(', ');
            grid.append(personTile(p, {
              sub: known
            }));
          });
          screen.body.append(hint());
          screen.refresh();
        }, function () {
          self.activity.loader(false);
          grid.append($('<div class="actors-empty"></div>').text(t('actors_nothing')));
        });
      }

      // ---------- каркас ----------

      function draw() {
        screen.clear();
        if (tab === 'top') drawTop();else if (tab === 'search') drawSearch();else drawMine();
      }
      function redraw() {
        draw();
        screen.refresh();
      }
      this.create = function () {
        [['mine', '⭐ ' + t('actors_tab_mine')], ['top', '🔥 ' + t('actors_tab_top')], ['search', '🔍 ' + t('actors_tab_search')]].forEach(function (d) {
          var b = screen.button(d[1], function () {
            setTab(d[0]);
          }, 'actors-tab');
          tabs[d[0]] = b;
        });
        for (var k in tabs) tabs[k].toggleClass('actors-tab--active', k === tab);
        draw();
        bus.follow('change', onChange);
        if (tab === 'search' && !Lampa.Storage.get(KEY_QUERY, '')) setTimeout(askQuery, 400);
        return this.render();
      };
      function onChange() {
        if (tab !== 'mine') return; // у Топі/Пошуку не перемальовуємо під час перегляду
        clearTimeout(timer);
        timer = setTimeout(function () {
          if (screen.alive()) redraw();
        }, 150);
      }
      var baseDestroy = this.destroy;
      this.destroy = function () {
        clearTimeout(timer);
        bus.remove('change', onChange);
        baseDestroy.call(self);
      };
    }

    // Топ акторів: тренди дня/тижня, популярні (TMDB) і мій особистий рейтинг.
    var TABS = ['day', 'week', 'popular', 'mine'];
    var KEY_TAB = 'actors_top_tab';
    function TopActors(object) {
      var self = this;
      var screen = createScreen(this);
      var tab = Lampa.Storage.get(KEY_TAB, 'week');
      var page = 1;
      var grid = null;
      var tabButtons = {};
      var moreBtn = null;
      function tile(p, opts) {
        var el = actorTile(p, opts);
        el.on('hover:enter', function () {
          Lampa.Router.call('actor', {
            id: p.id,
            name: p.name,
            known_for_department: p.known_for_department || 'Acting'
          });
        });
        el.on('hover:long', function () {
          openActions(p, {
            onChange: function onChange() {
              if (tab === 'mine') load();
            }
          });
        });
        if (isSubscribed(p.id)) el.addClass('actors-tile--subscribed');
        screen.focusable(el);
        return el;
      }
      function setTab(name) {
        tab = name;
        Lampa.Storage.set(KEY_TAB, tab);
        for (var k in tabButtons) tabButtons[k].toggleClass('actors-btn--active', k === tab);
        page = 1;
        load();
      }
      function knownFor(p) {
        var k = (p.known_for || []).slice(0, 2).map(function (w) {
          return w.title || w.name;
        });
        return k.join(', ');
      }
      function load() {
        screen.clear();
        grid = $('<div class="actors-grid"></div>');
        screen.body.append(grid);
        if (tab === 'mine') {
          var mine = list().filter(function (s) {
            return s.rating > 0;
          });
          mine.sort(function (a, b) {
            return b.rating - a.rating || (a.name || '').localeCompare(b.name || '');
          });
          if (!mine.length) return screen.empty(t('actors_rate') + ': ' + t('actors_empty'));
          mine.forEach(function (s, i) {
            var sub = s.rating + '/10';
            if (i === 0) sub = '🏆 ' + t('actors_best') + ' · ' + sub;
            grid.append(tile(s, {
              rank: i + 1,
              sub: sub
            }));
          });
          screen.refresh();
          return;
        }
        screen.network.clear();
        self.activity.loader(true);
        topPeople(tab, page, append, function () {
          self.activity.loader(false);
          screen.empty(t('actors_nothing'));
          screen.refresh();
        });
      }
      function append(data) {
        if (!screen.alive()) return;
        self.activity.loader(false);
        var offset = (page - 1) * 20;
        data.results.forEach(function (p, i) {
          var el = tile(p, {
            rank: offset + i + 1,
            sub: knownFor(p)
          });
          if (i === 0 && page > 1) screen.setLast(el); // фокус на першу нову плитку
          grid.append(el);
        });
        if (moreBtn) moreBtn.remove();
        moreBtn = null;
        if (page < Math.min(data.total_pages, 25)) {
          moreBtn = $('<div class="actors-btn selector actors-more">' + t('actors_more') + '</div>');
          moreBtn.on('hover:enter', function () {
            page++;
            moreBtn.remove();
            moreBtn = null;
            self.activity.loader(true);
            topPeople(tab, page, append, function () {
              self.activity.loader(false);
            });
          });
          screen.focusable(moreBtn);
          screen.body.append(moreBtn);
        }
        screen.refresh();
      }
      this.create = function () {
        TABS.forEach(function (name) {
          tabButtons[name] = screen.button(t('actors_top_' + name), function () {
            setTab(name);
          });
        });
        setTab(TABS.indexOf(tab) >= 0 ? tab : 'week');
        return this.render();
      };
    }

    // «Ви вже бачили»: роботи, що є в історії або закладках Lampa (Lampa.Favorite).
    var TYPES = ['history', 'book', 'like', 'wath', 'viewed', 'look'];
    var cache = null;
    var cacheTime = 0;
    function mediaOf(card) {
      if (card.media_type === 'tv' || card.media_type === 'movie') return card.media_type;
      return card.original_name || card.first_air_date || card.number_of_seasons ? 'tv' : 'movie';
    }
    function key$1(card) {
      return mediaOf(card) + ':' + card.id;
    }
    function set() {
      var now = new Date().getTime();
      if (cache && now - cacheTime < 30000) return cache;
      cache = {};
      for (var i = 0; i < TYPES.length; i++) {
        var list = [];
        try {
          list = Lampa.Favorite.get({
            type: TYPES[i]
          }) || [];
        } catch (e) {}
        for (var j = 0; j < list.length; j++) if (list[j] && list[j].id) cache[key$1(list[j])] = TYPES[i];
      }
      cacheTime = now;
      return cache;
    }
    function isSeen(card) {
      return !!set()[key$1(card)];
    }
    function badge(render, data) {
      if (!render || !data) return;
      var el = render.jquery ? render : $(render);
      var has = el.find('.actors-seen-badge');
      if (!isSeen(data)) {
        has.remove(); // прибрали з історії/закладок
        return;
      }
      if (has.length) return;
      var view = el.find('.card__view');
      (view.length ? view : el).append('<div class="actors-seen-badge">&#10003; ' + t('actors_seen') + '</div>');
    }

    // Позначки на картках нативної сторінки актора.
    // Рядки фільмографії там створюються без модуля Event (подій 'line' немає), тому
    // стежимо за DOM: кожна картка Lampa має element.card_data (interaction/card/module/card.js).
    var observers = [];
    function scan(root) {
      var cards = root.querySelectorAll ? root.querySelectorAll('.card') : [];
      for (var i = 0; i < cards.length; i++) {
        if (cards[i].card_data) badge(cards[i], cards[i].card_data);
      }
    }
    function observe(object) {
      if (!object || !object.activity || !window.MutationObserver) return;
      var root = object.activity.render()[0];
      if (!root || root.__actors_seen) return;
      root.__actors_seen = true;
      scan(root);
      var timer = null;
      var mo = new MutationObserver(function () {
        clearTimeout(timer);
        timer = setTimeout(function () {
          scan(root);
        }, 150);
      });
      mo.observe(root, {
        childList: true,
        subtree: true
      });
      observers.push({
        object: object,
        mo: mo,
        root: root
      });
    }
    function release(object) {
      observers = observers.filter(function (o) {
        if (o.object !== object) return true;
        o.mo.disconnect();
        return false;
      });
    }
    function init$4() {
      var onFavorite = function onFavorite() {
        cache = null;
        for (var i = 0; i < observers.length; i++) scan(observers[i].root);
      };
      // Lampa 3.x: зміни закладок/історії приходять як Listener 'state:changed' (target 'favorite'),
      // так само їх слухає interaction/card/module/favorite.js
      Lampa.Listener.follow('state:changed', function (e) {
        if (e && (e.target === 'favorite' || e.target === 'timeline')) onFavorite();
      });
      if (Lampa.Favorite.listener) {
        Lampa.Favorite.listener.follow('add', onFavorite);
        Lampa.Favorite.listener.follow('remove', onFavorite);
      }
      Lampa.Listener.follow('activity', function (e) {
        if (e.component !== 'actor' && e.component !== 'actors_native_actor') return;
        if (e.type === 'start') observe(e.object);
        if (e.type === 'destroy') release(e.object);
      });
    }

    // Статистика актора: кількість робіт, середній рейтинг, найкращий і найновіший, роки активності.
    function ActorStats(object) {
      var self = this;
      var screen = createScreen(this);
      var person = object.person;
      function stat(label, value) {
        var el = $('<div class="actors-stat selector"><div class="actors-stat__label">' + escape(label) + '</div><div class="actors-stat__value">' + escape(value) + '</div></div>');
        screen.focusable(el);
        return el;
      }
      function render(cast) {
        if (!screen.alive()) return;
        self.activity.loader(false);
        var s = stats(cast, isSeen);
        var box = $('<div class="actors-stats"></div>');
        box.append(stat(t('actors_stats_works'), s.works));
        box.append(stat(t('actors_stats_movies'), s.movies));
        box.append(stat(t('actors_stats_tv'), s.tv));
        box.append(stat(t('actors_stats_avg'), s.avg ? s.avg.toFixed(1) : '—'));
        box.append(stat(t('actors_stats_years'), s.from ? s.from === s.to ? s.from : s.from + '–' + s.to : '—'));
        box.append(stat(t('actors_stats_seen'), s.seen + ' / ' + s.works));
        screen.body.append(box);
        var works = $('<div class="actors-grid"></div>');
        if (s.best) {
          screen.body.append('<div class="actors-section-title">' + t('actors_stats_best') + '</div>');
          works.append(screen.focusable(workTile(s.best, {
            seen: isSeen(s.best),
            seenText: t('actors_seen')
          })));
        }
        screen.body.append(works);
        if (s.latest) {
          screen.body.append('<div class="actors-section-title">' + t('actors_stats_latest') + '</div>');
          var latest = $('<div class="actors-grid"></div>');
          latest.append(screen.focusable(workTile(s.latest, {
            seen: isSeen(s.latest),
            seenText: t('actors_seen')
          })));
          screen.body.append(latest);
        }
        screen.refresh();
      }
      this.create = function () {
        self.activity.loader(true);
        screen.button(t('actors_filmography'), function () {
          Lampa.Activity.push({
            url: '',
            title: person.name + ' — ' + t('actors_filmography'),
            component: 'actors_filmography',
            person: person,
            page: 1
          });
        });
        credits(person.id, render, function () {
          self.activity.loader(false);
          screen.empty(t('actors_nothing'));
        });
        return this.render();
      };
    }

    // Фільмографія з фільтрами: тип, роки, мінімальний рейтинг, тільки головні ролі.
    var KEY = 'actors_film_filter';
    function defaults() {
      var f = Lampa.Storage.get(KEY, '{}');
      return {
        type: f.type || 'all',
        from: 0,
        // роки — для кожного актора свої, не зберігаємо
        to: 0,
        minRating: f.minRating || 0,
        lead: !!f.lead
      };
    }
    function Filmography(object) {
      var self = this;
      var screen = createScreen(this);
      var person = object.person;
      var cast = [];
      var filter = defaults();
      var buttons = {};
      function save() {
        Lampa.Storage.set(KEY, {
          type: filter.type,
          minRating: filter.minRating,
          lead: filter.lead
        });
      }
      function labels() {
        buttons.type.text(t('actors_filter_type') + ': ' + t('actors_filter_' + filter.type));
        buttons.years.text(t('actors_filter_years') + ': ' + (filter.from || filter.to ? (filter.from || '…') + '–' + (filter.to || '…') : t('actors_filter_any')));
        buttons.rating.text(t('actors_filter_rating') + ': ' + (filter.minRating ? filter.minRating + '+' : t('actors_filter_any')));
        buttons.lead.text(t('actors_filter_lead') + ': ' + t(filter.lead ? 'actors_filter_yes' : 'actors_filter_no'));
      }
      function select(title, items, onPick) {
        Lampa.Select.show({
          title: title,
          items: items,
          onSelect: function onSelect(it) {
            Lampa.Controller.toggle('content');
            onPick(it);
            save();
            labels();
            draw();
          },
          onBack: function onBack() {
            Lampa.Controller.toggle('content');
          }
        });
      }
      function pickYears() {
        var r = yearRange(cast);
        if (!r.min) return;
        var items = [{
          title: t('actors_filter_any'),
          from: 0,
          to: 0,
          selected: !filter.from && !filter.to
        }];
        // десятиліття + останні 5 років
        var now = new Date().getFullYear();
        items.push({
          title: now - 4 + '–' + (now + 5),
          from: now - 4,
          to: now + 5
        });
        for (var d = Math.floor(r.max / 10) * 10; d >= Math.floor(r.min / 10) * 10; d -= 10) {
          items.push({
            title: d + '–' + (d + 9),
            from: d,
            to: d + 9,
            selected: filter.from === d && filter.to === d + 9
          });
        }
        select(t('actors_filter_years'), items, function (it) {
          filter.from = it.from;
          filter.to = it.to;
        });
      }
      function draw() {
        screen.body.empty();
        var list = applyFilter(cast, filter);
        if (!list.length) return screen.empty(t('actors_nothing')) || screen.refresh();
        var grid = $('<div class="actors-grid"></div>');
        list.forEach(function (c) {
          var isSeen$1 = isSeen(c);
          grid.append(screen.focusable(workTile(c, {
            seen: isSeen$1,
            seenText: t('actors_seen')
          })));
        });
        screen.body.append(grid);
        screen.refresh();
      }
      this.create = function () {
        buttons.type = screen.button('', function () {
          select(t('actors_filter_type'), ['all', 'movie', 'tv'].map(function (v) {
            return {
              title: t('actors_filter_' + v),
              value: v,
              selected: filter.type === v
            };
          }), function (it) {
            filter.type = it.value;
          });
        });
        buttons.years = screen.button('', pickYears);
        buttons.rating = screen.button('', function () {
          select(t('actors_filter_rating'), [0, 5, 6, 7, 7.5, 8].map(function (v) {
            return {
              title: v ? v + '+' : t('actors_filter_any'),
              value: v,
              selected: filter.minRating === v
            };
          }), function (it) {
            filter.minRating = it.value;
          });
        });
        buttons.lead = screen.button('', function () {
          filter.lead = !filter.lead;
          save();
          labels();
          draw();
        });
        labels();
        self.activity.loader(true);
        credits(person.id, function (data) {
          if (!screen.alive()) return;
          self.activity.loader(false);
          cast = data;
          draw();
        }, function () {
          self.activity.loader(false);
          screen.empty(t('actors_nothing'));
        });
        return this.render();
      };
    }

    // Спільні фільми двох акторів.
    function CommonFilms(object) {
      var self = this;
      var screen = createScreen(this);
      var a = object.a,
        b = object.b;
      this.create = function () {
        self.activity.loader(true);
        var castA = null,
          castB = null,
          failed = false;
        function done() {
          if (!screen.alive() || failed || !castA || !castB) return;
          self.activity.loader(false);
          var list = common(castA, castB);
          if (!list.length) return screen.empty(t('actors_common_none'));
          var grid = $('<div class="actors-grid"></div>');
          list.forEach(function (x) {
            var role = [x.roleA, x.roleB].filter(Boolean).join(' / ');
            grid.append(screen.focusable(workTile(x.credit, {
              role: role,
              seen: isSeen(x.credit),
              seenText: t('actors_seen')
            })));
          });
          screen.body.append(grid);
          screen.refresh();
        }
        function fail() {
          if (failed) return;
          failed = true;
          self.activity.loader(false);
          screen.empty(t('actors_nothing'));
        }
        credits(a.id, function (c) {
          castA = c;
          done();
        }, fail);
        credits(b.id, function (c) {
          castB = c;
          done();
        }, fail);
        return this.render();
      };
    }
    function push(a, b) {
      Lampa.Activity.push({
        url: '',
        title: a.name + ' + ' + b.name,
        component: 'actors_common',
        a: {
          id: a.id,
          name: a.name
        },
        b: {
          id: b.id,
          name: b.name
        },
        page: 1
      });
    }

    // Вибір другого актора з підписок (першого вже знаємо)
    function pickSecond(first) {
      var back = Lampa.Controller.enabled().name;
      var others = sorted('name').filter(function (s) {
        return s.id != first.id;
      });
      if (!others.length) return Lampa.Noty.show(t('actors_common_need_two'));
      Lampa.Select.show({
        title: t('actors_common_pick') + ' (' + first.name + ')',
        items: others.map(function (s) {
          return {
            title: s.name,
            person: s
          };
        }),
        onSelect: function onSelect(it) {
          Lampa.Controller.toggle(back);
          push(first, it.person);
        },
        onBack: function onBack() {
          Lampa.Controller.toggle(back);
        }
      });
    }

    // Вибір обох акторів з підписок
    function pickTwo() {
      var back = Lampa.Controller.enabled().name;
      var subs = sorted('name');
      if (subs.length < 2) return Lampa.Noty.show(t('actors_common_need_two'));
      Lampa.Select.show({
        title: t('actors_common'),
        items: subs.map(function (s) {
          return {
            title: s.name,
            person: s
          };
        }),
        onSelect: function onSelect(it) {
          Lampa.Controller.toggle(back);
          setTimeout(function () {
            pickSecond(it.person);
          }, 50);
        },
        onBack: function onBack() {
          Lampa.Controller.toggle(back);
        }
      });
    }

    // Фільми й серіали по роках: рядок на кожен рік (новіші вгорі) з віком актора в той рік.
    var ROW_LIMIT$1 = 40;
    function dateOf$3(c) {
      return c.release_date || c.first_air_date || '';
    }

    // Групування (чиста функція): [{ year, items }] — роки за спаданням; без дати чи майбутні — у групі 'soon'.
    // birthYear: у серіалів TMDB дає рік старту всього серіалу, а не ролі — гостьова роль у шоу 1972 року
    // у актора 1968 р.н. потрапила б у «вік 4». Такі неможливі роки (до 8 років) пропускаємо.
    function groupByYear(cast, type, now, birthYear) {
      var groups = {},
        soon = [];
      cast.forEach(function (c) {
        if (isNoise(c)) return;
        if (type === 'movie' && c.media_type === 'tv') return;
        if (type === 'tv' && c.media_type !== 'tv') return;
        var d = dateOf$3(c);
        if (!d || d > now) return soon.push(c);
        var y = d.slice(0, 4);
        if (c.media_type === 'tv' && birthYear && parseInt(y, 10) < birthYear + 8) return;
        (groups[y] = groups[y] || []).push(c);
      });
      var out = Object.keys(groups).sort().reverse().map(function (y) {
        return {
          year: y,
          items: groups[y].sort(function (a, b) {
            return dateOf$3(a) < dateOf$3(b) ? 1 : dateOf$3(a) > dateOf$3(b) ? -1 : 0;
          })
        };
      });
      if (soon.length) {
        soon.sort(function (a, b) {
          var da = dateOf$3(a),
            db = dateOf$3(b);
          if (!da) return 1;
          if (!db) return -1;
          return da < db ? -1 : 1;
        });
        out.unshift({
          year: 'soon',
          items: soon
        });
      }
      return out;
    }
    function ageInYear(birthday, year) {
      if (!birthday) return 0;
      var a = parseInt(year, 10) - parseInt(birthday.slice(0, 4), 10);
      return a >= 0 && a < 120 ? a : 0;
    }
    function Chrono(object) {
      var self = this;
      var screen = createScreen(this);
      var person = object.person || {};
      var cast = [];
      var type = 'all';
      var rows = [];
      var typeBtn, yearBtn;
      var year = object.year ? String(object.year) : ''; // '' — усі роки

      function typeLabel() {
        typeBtn.text(t('actors_filter_type') + ': ' + t('actors_filter_' + type));
      }
      function yearLabel() {
        yearBtn.text(t('actors_chrono_year') + ': ' + (year === 'soon' ? t('actors_chrono_soon') : year || t('actors_chrono_all_years')));
      }
      function now() {
        return new Date().toISOString().slice(0, 10);
      }
      function birthYear() {
        return person.birthday ? parseInt(person.birthday.slice(0, 4), 10) : 0;
      }
      function ageText(y) {
        var a = person.deathday && y > person.deathday.slice(0, 4) ? 0 : ageInYear(person.birthday, y);
        return a ? t('actors_chrono_age') + ' ' + a : '';
      }

      // список років із кількістю робіт — OK показує тільки вибраний рік
      function pickYear() {
        var back = Lampa.Controller.enabled().name;
        var groups = groupByYear(cast, type, now(), birthYear());
        var items = [{
          title: t('actors_chrono_all_years'),
          value: '',
          selected: !year
        }];
        groups.forEach(function (g) {
          items.push({
            title: g.year === 'soon' ? '🔜 ' + t('actors_chrono_soon') : g.year,
            subtitle: [g.items.length + ' ' + t('actors_chip_works'), g.year === 'soon' ? '' : ageText(g.year)].filter(Boolean).join(' · '),
            value: g.year,
            selected: g.year === year
          });
        });
        Lampa.Select.show({
          title: t('actors_chrono_year'),
          items: items,
          onSelect: function onSelect(it) {
            year = it.value;
            yearLabel();
            Lampa.Controller.toggle(back);
            draw();
          },
          onBack: function onBack() {
            Lampa.Controller.toggle(back);
          }
        });
      }
      function row(title, sub, items) {
        var wrap = $('<div class="actors-row"><div class="actors-row__head"><div class="actors-row__title"></div><div class="actors-row__count"></div></div></div>');
        wrap.find('.actors-row__title').text(title);
        wrap.find('.actors-row__count').text(sub);
        var hs = new Lampa.Scroll({
          horizontal: true,
          step: 300
        });
        rows.push(hs);
        var line = $('<div class="actors-row__line"></div>');
        items.slice(0, ROW_LIMIT$1).forEach(function (c) {
          var el = workTile(c, {
            seen: isSeen(c),
            seenText: t('actors_seen')
          });
          el.on('hover:focus', function () {
            screen.setLast(el);
            hs.update(el, false);
            screen.scroll.update(wrap, true);
          });
          line.append(el);
        });
        hs.append(line);
        wrap.append(hs.render());
        screen.body.append(wrap);
      }
      function draw() {
        rows.forEach(function (r) {
          r.destroy();
        });
        rows = [];
        screen.clear();
        var all = groupByYear(cast, type, now(), birthYear());
        var lastYear = all.length ? all[all.length - 1].year : '';
        var groups = year ? all.filter(function (g) {
          return g.year === year;
        }) : all;
        if (!groups.length) screen.empty(t('actors_nothing'));
        groups.forEach(function (g) {
          if (g.year === 'soon') return row('🔜 ' + t('actors_chrono_soon'), g.items.length, g.items);
          var a = ageText(g.year);
          var title = g.year + (a ? '  ·  ' + a : '') + (g.year === lastYear && lastYear !== 'soon' ? '  ·  ' + t('actors_debut') : '');
          row(title, g.items.length, g.items);
        });
        screen.refresh();
      }
      typeBtn = screen.button('', function () {
        var back = Lampa.Controller.enabled().name;
        Lampa.Select.show({
          title: t('actors_filter_type'),
          items: ['all', 'movie', 'tv'].map(function (k) {
            return {
              title: t('actors_filter_' + k),
              value: k,
              selected: k === type
            };
          }),
          onSelect: function onSelect(it) {
            type = it.value;
            typeLabel();
            // рік міг зникнути після зміни типу — тоді показуємо всі
            if (year && !groupByYear(cast, type, now(), birthYear()).some(function (g) {
              return g.year === year;
            })) {
              year = '';
              yearLabel();
            }
            Lampa.Controller.toggle(back);
            draw();
          },
          onBack: function onBack() {
            Lampa.Controller.toggle(back);
          }
        });
      });
      typeLabel();
      yearBtn = screen.button('', pickYear);
      yearLabel();
      this.create = function () {
        self.activity.loader(true);
        credits(person.id, function (c) {
          if (!screen.alive()) return;
          self.activity.loader(false);
          cast = c;
          draw();
        }, function () {
          if (!screen.alive()) return;
          self.activity.loader(false);
          screen.empty(t('actors_nothing'));
          screen.refresh();
        });
        return this.render();
      };
      var baseDestroy = this.destroy;
      this.destroy = function () {
        rows.forEach(function (r) {
          r.destroy();
        });
        baseDestroy.call(self);
      };
    }

    // Рядки на головній (Lampa.ContentRows): «Нове від моїх акторів» та блок улюбленого актора.
    var LOCAL_LIMIT_SUBS = 15;
    function dateOf$2(c) {
      return c.release_date || c.first_air_date || '';
    }
    function shiftDate(days) {
      return new Date(new Date().getTime() + days * 86400000).toISOString().slice(0, 10);
    }
    function toCard(c) {
      var card = {
        id: c.id,
        poster_path: c.poster_path,
        backdrop_path: c.backdrop_path,
        vote_average: c.vote_average || 0,
        source: 'tmdb'
      };
      if (c.media_type === 'tv') {
        card.name = c.name || c.title;
        card.original_name = c.original_name || c.original_title || card.name;
        card.first_air_date = c.first_air_date || c.release_date;
      } else {
        card.title = c.title || c.name;
        card.original_title = c.original_title || card.title;
        card.release_date = c.release_date;
      }
      return card;
    }

    // Локальна стрічка без сервера: нові з моменту підписки + свіжі релізи + анонси
    function localFeed(done) {
      var subs = list().slice().sort(function (a, b) {
        return (b.new_count || 0) - (a.new_count || 0) || b.added - a.added;
      });
      subs = subs.slice(0, LOCAL_LIMIT_SUBS);
      if (!subs.length) return done([]);
      var snaps = snapshots();
      var from = shiftDate(-120),
        to = shiftDate(365);
      var seen = {},
        out = [],
        left = subs.length;
      subs.forEach(function (s) {
        credits(s.id, function (cast) {
          var fresh = {};
          var snap = snaps[s.id] && snaps[s.id].keys;
          if (snap && snap.fresh) for (var i = 0; i < snap.fresh.length; i++) fresh[snap.fresh[i]] = true;
          cast.forEach(function (c) {
            var k = creditKey(c);
            var d = dateOf$2(c);
            if (seen[k] || !c.poster_path || isNoise(c)) return;
            if (fresh[k] || d && d >= from && d <= to) {
              seen[k] = true;
              out.push(c);
            }
          });
          if (--left === 0) finish();
        }, function () {
          if (--left === 0) finish();
        });
      });
      function finish() {
        out.sort(function (a, b) {
          return dateOf$2(a) < dateOf$2(b) ? 1 : -1;
        });
        done(out.slice(0, 40));
      }
    }
    function serverFeed(done, fallback) {
      request('GET', '/feed?limit=40', null, function (json) {
        var items = json && json.items || [];
        if (!items.length) return fallback();
        var seen = {};
        done(items.map(function (it) {
          return it.credit;
        }).filter(function (c) {
          var k = c.media_type + ':' + c.id;
          if (seen[k]) return false;
          seen[k] = true;
          return true;
        }));
      }, fallback);
    }
    function init$3() {
      if (!Lampa.ContentRows) return;
      Lampa.ContentRows.add({
        name: 'actors_favorite',
        title: t('actors_favorite'),
        index: 1,
        screen: ['main'],
        call: function call() {
          var fav = getFavorite();
          if (!fav) return;
          return function (call) {
            credits(fav.id, function (cast) {
              var list = cast.filter(function (c) {
                return c.poster_path && !isNoise(c);
              }).sort(function (a, b) {
                return dateOf$2(a) < dateOf$2(b) ? 1 : -1;
              });
              if (!list.length) return call();
              call({
                title: '★ ' + t('actors_favorite') + ': ' + fav.name,
                results: list.slice(0, 20).map(toCard),
                total_pages: 1
              });
            }, function () {
              call();
            });
          };
        }
      });
      Lampa.ContentRows.add({
        name: 'actors_feed',
        title: t('actors_feed'),
        index: 2,
        screen: ['main'],
        call: function call() {
          if (!list().length) return;
          return function (call) {
            var deliver = function deliver(list) {
              if (!list.length) return call();
              call({
                title: t('actors_feed'),
                results: list.map(toCard),
                total_pages: 1
              });
            };
            var local = function local() {
              localFeed(deliver);
            };
            if (linked$2()) serverFeed(deliver, local);else local();
          };
        }
      });
    }

    // Експорт/імпорт підписок у JSON.
    function exportJson() {
      return JSON.stringify({
        version: 1,
        exported_at: new Date().toISOString(),
        subscriptions: list().map(function (s) {
          return {
            id: s.id,
            name: s.name,
            profile_path: s.profile_path,
            favorite: !!s.favorite,
            rating: s.rating || 0,
            added: s.added
          };
        })
      });
    }

    // Приймає { subscriptions: [...] } або просто масив.
    // Для вже наявних підписок оновлюються лише поля, присутні в JSON; ім'я не перезаписується.
    // Записи отримують updated = зараз, тож при синхронізації вони «свіжіші» за серверні.
    function parse(text, existing) {
      var data = JSON.parse(text);
      var list = isArray(data) ? data : data && (data.subscriptions || data.items);
      if (!isArray(list)) throw new Error('bad format');
      var stamp = now$1();
      var get = existing || function () {
        return null;
      };
      return list.filter(function (s) {
        return s && parseInt(s.id, 10) > 0;
      }).map(function (s) {
        var id = parseInt(s.id, 10);
        var cur = get(id) || {};
        return {
          id: id,
          name: cur.name || String(s.name || ''),
          profile_path: cur.profile_path || String(s.profile_path || ''),
          favorite: s.favorite !== undefined ? !!s.favorite : !!cur.favorite,
          rating: s.rating !== undefined ? Math.max(0, Math.min(10, parseInt(s.rating, 10) || 0)) : cur.rating || 0,
          added: cur.added || s.added || stamp,
          updated: stamp,
          deleted: false
        };
      });
    }
    function doExport() {
      var json = exportJson();
      var count = list().length;
      Lampa.Utils.copyTextToClipboard(json, function () {
        Lampa.Noty.show(t('actors_export_done') + ' (' + count + ')');
      }, function () {});
      // на ТВ буфер обміну часто недоступний — бот надішле файл
      if (linked$2()) {
        request('POST', '/backup', {}, function () {
          Lampa.Noty.show(t('actors_export_tg') + ' (' + count + ')');
        }, function () {});
      }
    }
    function doImport() {
      Lampa.Input.edit({
        value: '',
        free: true,
        nosave: true,
        title: t('actors_import')
      }, function (value) {
        Lampa.Controller.toggle('settings_component');
        if (!value) return;
        try {
          var items = parse(value, get$1);
          merge(items);
          Lampa.Noty.show(t('actors_import_done') + ' ' + items.length);
        } catch (e) {
          Lampa.Noty.show(t('actors_import_error'));
        }
      });
    }
    function params(component) {
      Lampa.SettingsApi.addParam({
        component: component,
        param: {
          name: 'actors_export',
          type: 'button'
        },
        field: {
          name: t('actors_export')
        },
        onChange: doExport
      });
      Lampa.SettingsApi.addParam({
        component: component,
        param: {
          name: 'actors_import',
          type: 'button'
        },
        field: {
          name: t('actors_import')
        },
        onChange: doImport
      });
    }

    // Wikidata: родина (подружжя, діти, батьки, брати/сестри), нагороди, громадянство, зріст.
    // Без ключів; CORS дозволено (origin=*). Зв'язок з TMDB — властивість P4985 (TMDB person ID).
    // 3 короткі запити: пошук QID за TMDB id → claims актора → підписи + TMDB id / стать родичів.

    var API = 'https://www.wikidata.org/w/api.php';
    var SPARQL = 'https://query.wikidata.org/sparql';
    var CACHE_KEY = 'actors_wd2';
    var CACHE_DAYS = 7;
    var CACHE_MAX = 80;
    var MALE = 'Q6581097';
    var FEMALE = 'Q6581072';

    // порядок показу: пара, діти, батьки, брати/сестри
    var FAMILY = [['P26', 'spouse'], ['P451', 'partner'], ['P40', 'child'], ['P22', 'father'], ['P25', 'mother'], ['P3373', 'sibling']];
    var AWARDS_MAX = 40;

    // Відповідь гарантовано приходить рівно один раз: на деяких ТВ запит «висне» без onerror/ontimeout,
    // тому є власний таймер
    function xhr(url, headers, ok, err) {
      var finished = false;
      var timer;
      var finish = function finish(fn, arg) {
        if (finished) return;
        finished = true;
        clearTimeout(timer);
        try {
          fn(arg);
        } catch (e) {
          if (fn !== err) err();
        }
      };
      timer = setTimeout(function () {
        finish(err);
        try {
          x.abort();
        } catch (e) {}
      }, 12000);
      try {
        var x = new XMLHttpRequest();
        x.open('GET', url, true);
        try {
          x.timeout = 11000;
        } catch (e) {}
        for (var h in headers) x.setRequestHeader(h, headers[h]);
        x.onload = function () {
          if (x.status !== 200) return finish(err);
          var json;
          try {
            json = JSON.parse(x.responseText);
          } catch (e) {
            return finish(err);
          }
          finish(ok, json);
        };
        x.onerror = x.ontimeout = x.onabort = function () {
          finish(err);
        };
        x.send();
      } catch (e) {
        finish(err);
      }
    }
    function api(params, ok, err) {
      var q = [];
      params.format = 'json';
      params.origin = '*';
      for (var k in params) q.push(k + '=' + encodeURIComponent(params[k]));
      xhr(API + '?' + q.join('&'), {}, ok, err);
    }
    function idOf(snak) {
      var v = snak && snak.datavalue && snak.datavalue.value;
      return v && v.id ? v.id : '';
    }
    function yearOf(qualifiers, prop) {
      var q = qualifiers && qualifiers[prop] && qualifiers[prop][0];
      var v = q && q.datavalue && q.datavalue.value;
      var m = v && typeof v.time === 'string' ? v.time.match(/^[+-]?(\d{4})/) : null;
      return m ? parseInt(m[1], 10) : 0;
    }

    // Чисті функції (тестуються без мережі)

    // claims актора → { family: [{ qid, kind, from, to }], awards: [qid], countries: [qid], height }
    function parseClaims(claims) {
      claims = claims || {};
      var seenQ = {};
      var family = [];
      FAMILY.forEach(function (pair) {
        (claims[pair[0]] || []).forEach(function (c) {
          var q = idOf(c.mainsnak);
          if (!q || seenQ[q] || c.rank === 'deprecated') return;
          seenQ[q] = true;
          family.push({
            qid: q,
            kind: pair[1],
            from: yearOf(c.qualifiers, 'P580'),
            to: yearOf(c.qualifiers, 'P582')
          });
        });
      });
      var list = function list(prop, max) {
        var out = [],
          s = {};
        (claims[prop] || []).forEach(function (c) {
          var q = idOf(c.mainsnak);
          if (q && !s[q] && c.rank !== 'deprecated' && out.length < max) {
            s[q] = true;
            out.push(q);
          }
        });
        return out;
      };
      return {
        family: family,
        awards: list('P166', AWARDS_MAX),
        countries: list('P27', 3),
        height: heightOf(claims.P2048)
      };
    }

    // зріст у см: Wikidata зберігає і в метрах (Q11573), і в сантиметрах (Q174728)
    function heightOf(list) {
      var c = list && list[0];
      var v = c && c.mainsnak && c.mainsnak.datavalue && c.mainsnak.datavalue.value;
      var n = v ? parseFloat(v.amount) : 0;
      if (!(n > 0)) return 0;
      if (n < 3) n = n * 100;
      return n >= 100 && n <= 250 ? Math.round(n) : 0;
    }

    // людська назва зв'язку з урахуванням статі й розлучення
    var REL = {
      spouse: {
        m: 'actors_rel_husband',
        f: 'actors_rel_wife',
        x: 'actors_rel_spouse'
      },
      partner: {
        m: 'actors_rel_partner_m',
        f: 'actors_rel_partner_f',
        x: 'actors_rel_partner_m'
      },
      child: {
        m: 'actors_rel_son',
        f: 'actors_rel_daughter',
        x: 'actors_rel_child'
      },
      father: {
        m: 'actors_rel_father',
        f: 'actors_rel_father',
        x: 'actors_rel_father'
      },
      mother: {
        m: 'actors_rel_mother',
        f: 'actors_rel_mother',
        x: 'actors_rel_mother'
      },
      sibling: {
        m: 'actors_rel_brother',
        f: 'actors_rel_sister',
        x: 'actors_rel_sibling'
      }
    };
    function relationKey(m) {
      var r = REL[m.kind] || REL.sibling;
      var key = m.gender === 'm' ? r.m : m.gender === 'f' ? r.f : r.x;
      return (m.kind === 'spouse' || m.kind === 'partner') && m.to ? key + '_ex' : key;
    }
    function labelLangs() {
      var c = langCode();
      return c === 'en' ? ['en'] : [c, 'en', c === 'uk' ? 'ru' : 'uk'];
    }
    function pickLabel(entity) {
      var l = entity && entity.labels || {};
      var langs = labelLangs();
      for (var i = 0; i < langs.length; i++) if (l[langs[i]]) return l[langs[i]].value;
      for (var k in l) return l[k].value;
      return '';
    }

    // головні премії — нагору списку (Wikidata віддає в довільному порядку)
    var MAJOR = [/оскар|academy award|оскар/i, /глобус|golden globe/i, /емм[іи]|emmy/i, /bafta/i, /канн|cannes|пальмов/i, /венец|venice|золот(ий|ой) лев/i, /берлін|berlin|ведмід|медвед/i, /grammy|гремм|грэмм/i, /tony|тоні/i, /sag award|гільдії акторів|гильдии актёров/i];
    function majorRank(name) {
      if (/raspberry|малин/i.test(name)) return 99;
      for (var i = 0; i < MAJOR.length; i++) if (MAJOR[i].test(name)) return i;
      return 50;
    }
    function isMajorAward(name) {
      return majorRank(name) < 50;
    }
    function sortAwards(names) {
      return names.map(function (n, i) {
        return {
          n: n,
          i: i,
          r: majorRank(n)
        };
      }).sort(function (a, b) {
        return a.r - b.r || a.i - b.i;
      }).map(function (x) {
        return x.n;
      });
    }

    // ---------- кеш ----------

    function cacheGet(id) {
      try {
        var all = Lampa.Storage.get(CACHE_KEY, '{}') || {};
        var e = all[id + ':' + langCode()];
        return e && e.d && Date.now() - e.t < CACHE_DAYS * 864e5 ? e.d : null;
      } catch (err) {
        return null;
      }
    }

    // кеш необов'язковий: переповнене сховище на ТВ не повинне ламати показ
    function cachePut(id, data) {
      try {
        cacheWrite(id, data);
      } catch (e) {}
    }
    function cacheWrite(id, data) {
      var all = Lampa.Storage.get(CACHE_KEY, '{}') || {};
      all[id + ':' + langCode()] = {
        t: Date.now(),
        d: data
      };
      var keys = Object.keys(all);
      if (keys.length > CACHE_MAX) {
        keys.sort(function (a, b) {
          return all[a].t - all[b].t;
        });
        keys.slice(0, keys.length - CACHE_MAX).forEach(function (k) {
          delete all[k];
        });
      }
      Lampa.Storage.set(CACHE_KEY, all);
    }

    // ---------- запит ----------

    // TMDB id і стать родичів (один маленький SPARQL; якщо впаде — показуємо без них)
    function relativesInfo(qids, ok) {
      if (!qids.length) return ok({});
      var q = 'SELECT ?item ?tmdb ?g WHERE { VALUES ?item {' + qids.map(function (x) {
        return 'wd:' + x;
      }).join(' ') + '} OPTIONAL { ?item wdt:P4985 ?tmdb } OPTIONAL { ?item wdt:P21 ?g } }';
      xhr(SPARQL + '?format=json&query=' + encodeURIComponent(q), {
        Accept: 'application/sparql-results+json'
      }, function (json) {
        var out = {};
        (json && json.results && json.results.bindings || []).forEach(function (b) {
          var qid = b.item.value.split('/').pop();
          var o = out[qid] || (out[qid] = {});
          if (b.tmdb && !o.tmdb) o.tmdb = parseInt(b.tmdb.value, 10) || 0;
          if (b.g) {
            var g = b.g.value.split('/').pop();
            o.gender = g === MALE ? 'm' : g === FEMALE ? 'f' : '';
          }
        });
        ok(out);
      }, function () {
        ok({});
      });
    }

    // ok(info | null); info = { qid, family: [{ qid, name, kind, gender, tmdb, from, to }], awards: [назви], countries: [назви], height }
    function personInfo(tmdbId, ok) {
      var cached = cacheGet(tmdbId);
      if (cached) return ok(cached.qid ? cached : null);
      var empty = function empty() {
        ok(null);
      }; // мережеву помилку не кешуємо
      api({
        action: 'query',
        list: 'search',
        srsearch: 'haswbstatement:P4985=' + tmdbId,
        srlimit: 1
      }, function (s) {
        var hit = s && s.query && s.query.search && s.query.search[0];
        if (!hit) {
          cachePut(tmdbId, {
            qid: ''
          });
          return ok(null);
        }
        var qid = hit.title;
        api({
          action: 'wbgetentities',
          ids: qid,
          props: 'claims'
        }, function (e) {
          var ent = e && e.entities && e.entities[qid];
          if (!ent) return empty();
          var parsed = parseClaims(ent.claims);
          var famIds = parsed.family.map(function (f) {
            return f.qid;
          }).slice(0, 30);
          var ids = famIds.concat(parsed.countries, parsed.awards).slice(0, 50);
          var finish = function finish(labels, rel) {
            var name = function name(q) {
              return pickLabel(labels[q]);
            };
            var info = {
              qid: qid,
              family: parsed.family.slice(0, 30).map(function (f) {
                var r = rel[f.qid] || {};
                var en = labels[f.qid] && labels[f.qid].labels && labels[f.qid].labels.en;
                return {
                  qid: f.qid,
                  name: name(f.qid),
                  name_en: en ? en.value : '',
                  kind: f.kind,
                  gender: r.gender || '',
                  tmdb: r.tmdb || 0,
                  from: f.from,
                  to: f.to
                };
              }).filter(function (f) {
                return f.name && !/^Q\d+$/.test(f.name);
              }),
              awards: sortAwards(parsed.awards.map(name).filter(Boolean)),
              countries: parsed.countries.map(name).filter(Boolean),
              height: parsed.height
            };
            cachePut(tmdbId, info);
            ok(info);
          };
          if (!ids.length) return finish({}, {});
          api({
            action: 'wbgetentities',
            ids: ids.join('|'),
            props: 'labels',
            languages: 'uk|en|ru'
          }, function (l) {
            var labels = l && l.entities || {};
            relativesInfo(famIds, function (rel) {
              finish(labels, rel);
            });
          }, empty);
        }, empty);
      }, empty);
    }

    // Власна сторінка актора: шапка з фото й статистикою, дії та горизонтальні рядки робіт.
    // Підміняє стандартний компонент Lampa 'actor' (див. extras.js), стандартний лишається запасним.
    var ROW_LIMIT = 30;
    function today() {
      return new Date().toISOString().slice(0, 10);
    }
    function dateOf$1(c) {
      return c.release_date || c.first_air_date || '';
    }
    function byDateDesc(a, b) {
      var da = dateOf$1(a),
        db = dateOf$1(b);
      return da < db ? 1 : da > db ? -1 : 0;
    }
    function formatDate(str) {
      if (!str) return '';
      try {
        var p = Lampa.Utils.parseTime(str);
        return (p.short + ' ' + str.slice(0, 4)).toLowerCase();
      } catch (e) {
        return str;
      }
    }
    function age(birthday, deathday) {
      if (!birthday) return 0;
      var end = deathday ? new Date(deathday) : new Date();
      var b = new Date(birthday);
      var a = end.getFullYear() - b.getFullYear();
      if (end.getMonth() < b.getMonth() || end.getMonth() === b.getMonth() && end.getDate() < b.getDate()) a--;
      return a > 0 && a < 130 ? a : 0;
    }
    function yearsWord(n) {
      var code = langCode();
      if (code === 'en') return n === 1 ? 'year' : 'years';
      var m10 = n % 10,
        m100 = n % 100;
      var forms = code === 'ru' ? ['год', 'года', 'лет'] : ['рік', 'роки', 'років'];
      if (m10 === 1 && m100 !== 11) return forms[0];
      if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return forms[1];
      return forms[2];
    }
    function department(d) {
      var k = {
        Acting: 'actors_dept_acting',
        Directing: 'actors_dept_directing',
        Writing: 'actors_dept_writing',
        Production: 'actors_dept_production'
      }[d];
      return k ? t(k) : d || '';
    }
    function ActorPage(object) {
      var self = this;
      var screen = createScreen(this);
      var personId = parseInt(object.id, 10);
      var person$1 = null;
      var cast = [];
      var rows = []; // горизонтальні Lampa.Scroll — знищуємо в destroy
      var buttons = {};
      var backdrop = '';
      var wd = null; // дані Wikidata (родина, нагороди…), приходять у фоні
      var metaEl = null;
      var metaBase = [];
      screen.toolbar.addClass('hide');
      screen.root.addClass('actors-page');
      function personRef() {
        return {
          id: personId,
          name: person$1.name,
          profile_path: person$1.profile_path,
          known_for_department: person$1.known_for_department
        };
      }

      // ---------- шапка ----------

      function button(icon, text, onEnter, cls) {
        var b = $('<div class="actors-hbtn selector ' + (cls || '') + '"><span class="actors-hbtn__ico">' + icon + '</span><span class="actors-hbtn__text"></span></div>');
        b.find('.actors-hbtn__text').text(text);
        b.on('hover:enter', onEnter);
        screen.focusable(b);
        return b;
      }
      function paintButtons() {
        var sub = get$1(personId);
        buttons.sub.toggleClass('actors-hbtn--active', !!sub);
        buttons.sub.find('.actors-hbtn__text').text(t(sub ? 'actors_unsubscribe' : 'actors_subscribe'));
        buttons.fav.toggleClass('actors-hbtn--gold', !!(sub && sub.favorite));
        buttons.fav.find('.actors-hbtn__text').text(t(sub && sub.favorite ? 'actors_favorite' : 'actors_favorite_set'));
        buttons.rate.find('.actors-hbtn__text').text(sub && sub.rating ? sub.rating + ' / 10' : t('actors_rate_do'));
      }
      function openBio() {
        var text = person$1.biography || t('actors_bio_empty');
        Lampa.Modal.open({
          title: person$1.name,
          size: 'large',
          html: $('<div class="about actors-bio-full"></div>').html(escape(text).replace(/\n/g, '<br>')),
          onBack: function onBack() {
            Lampa.Modal.close();
            Lampa.Controller.toggle('content');
          }
        });
      }
      function hero(s) {
        var a = age(person$1.birthday, person$1.deathday);
        var meta = [];
        if (person$1.birthday) meta.push('🎂 ' + formatDate(person$1.birthday) + (a && !person$1.deathday ? ' (' + a + ' ' + yearsWord(a) + ')' : ''));
        if (person$1.deathday) meta.push('✝ ' + formatDate(person$1.deathday) + (a ? ' (' + a + ' ' + yearsWord(a) + ')' : ''));
        if (person$1.place_of_birth) meta.push('📍 ' + person$1.place_of_birth);
        var upcoming = cast.filter(function (c) {
          return !isNoise(c) && (!dateOf$1(c) || dateOf$1(c) > today());
        }).length;
        var chips = [s.works + ' ' + t('actors_chip_works'), s.avg ? '⭐ ' + s.avg.toFixed(1) : '', s.from ? s.from + (s.to && s.to !== s.from ? '–' + s.to : '') : '', s.seen ? '👁 ' + s.seen + ' ' + t('actors_chip_seen') : '', upcoming ? '🔜 ' + upcoming + ' ' + t('actors_chip_upcoming') : ''].filter(Boolean);

        // TMDB не має «оригінального імені» — беремо латинський варіант з also_known_as
        // ім'я англійською (з англомовного запиту TMDB), якщо відрізняється від локалізованого
        var orig = person$1.name_en && person$1.name_en !== person$1.name ? person$1.name_en : '';
        var html = $('<div class="actors-hero">' + '<div class="actors-hero__bg"></div>' + '<div class="actors-hero__body">' + '<div class="actors-hero__photo"><img src="./img/actor.svg" /></div>' + '<div class="actors-hero__info">' + '<div class="actors-hero__dept"></div>' + '<div class="actors-hero__name"></div>' + '<div class="actors-hero__orig"></div>' + '<div class="actors-hero__meta"></div>' + '<div class="actors-hero__bio"></div>' + '<div class="actors-hero__chips"></div>' + '<div class="actors-hero__buttons"></div>' + '</div>' + '</div>' + '</div>');
        html.find('.actors-hero__dept').text(department(person$1.known_for_department) + '  ·  v4');
        html.find('.actors-hero__name').text(person$1.name);
        if (orig) html.find('.actors-hero__orig').text(orig);else html.find('.actors-hero__orig').remove();
        metaEl = html.find('.actors-hero__meta');
        metaBase = meta;
        paintMeta();
        if (person$1.biography) html.find('.actors-hero__bio').text(person$1.biography);else html.find('.actors-hero__bio').remove();
        var chipBox = html.find('.actors-hero__chips');
        chips.forEach(function (c) {
          chipBox.append($('<span class="actors-chip"></span>').text(c));
        });
        if (backdrop) html.find('.actors-hero__bg').css('background-image', 'url(' + Lampa.Api.img(backdrop, 'w1280') + ')');
        var img = html.find('.actors-hero__photo img');
        img.on('error', function () {
          img.attr('src', './img/actor.svg');
        });
        if (person$1.profile_path) img.attr('src', Lampa.Api.img(person$1.profile_path, 'w500'));
        var box = html.find('.actors-hero__buttons');
        buttons.sub = button('🔔', '', function () {
          var on = toggle(personRef());
          notifyToggle(personRef(), on);
          paintButtons();
        }, 'actors-hbtn--primary');
        buttons.fav = button('★', '', function () {
          var sub = get$1(personId);
          setFavorite(personRef(), !(sub && sub.favorite));
          paintButtons();
        });
        buttons.rate = button('🏅', '', function () {
          openRating(personRef(), paintButtons);
        });
        box.append(buttons.sub, buttons.fav, buttons.rate);
        box.append(button('📖', t('actors_bio'), openBio));
        box.append(button('🎛', t('actors_filters'), function () {
          Lampa.Activity.push({
            url: '',
            title: person$1.name + ' — ' + t('actors_filmography'),
            component: 'actors_filmography',
            person: personRef(),
            page: 1
          });
        }));
        box.append(button('📅', t('actors_chrono'), openChrono));
        box.append(button('🎲', t('actors_pick'), pickWatch));
        buttons.pick = box.children().last();
        box.append(button('👥', t('actors_common'), function () {
          pickSecond(personRef());
        }));
        if (Lampa.Component.get('actors_native_actor')) {
          box.append(button('↩', t('actors_classic'), function () {
            Lampa.Activity.push({
              url: '',
              title: person$1.name,
              component: 'actors_native_actor',
              id: personId,
              job: object.job || 'acting',
              source: 'tmdb',
              page: 1
            });
          }));
        }
        paintButtons();
        return html;
      }

      // ---------- Wikidata: країна, зріст, нагороди, родина ----------

      function paintMeta() {
        if (!metaEl) return;
        var m = metaBase.slice();
        if (wd && wd.countries.length) m.push('🌍 ' + wd.countries.join(', '));
        if (wd && wd.height) m.push('📏 ' + wd.height + ' ' + t('actors_height_cm'));
        metaEl.text(m.join('   ·   '));
      }

      // список нагород — у бічному меню Lampa (Select): гортається пультом, Back закриває
      function openAwards() {
        var list = sortAwards(wd && wd.awards || []);
        var back = Lampa.Controller.enabled().name;
        var close = function close() {
          Lampa.Controller.toggle(back);
        };
        var items = list.map(function (a) {
          return {
            title: (isMajorAward(a) ? '🏆 ' : '🎖 ') + a
          };
        });
        if (!items.length) items.push({
          title: t('actors_awards_none')
        });
        items.push({
          title: t('actors_wd_source'),
          subtitle: ''
        });
        Lampa.Select.show({
          title: t('actors_awards') + ' (' + list.length + ')',
          items: items,
          onSelect: close,
          onBack: close
        });
      }
      function relSub(m) {
        var years = m.from ? m.from + '–' + (m.to || '') : '';
        return t(relationKey(m)) + (years ? ' · ' + years : '');
      }

      // TMDB: 1 — жінка, 2 — чоловік
      function tmdbGender(g) {
        return g === 1 ? 'f' : g === 2 ? 'm' : '';
      }
      function normName(n) {
        return String(n || '').toLowerCase().replace(/[^a-zа-яіїєґё0-9]+/gi, ' ').trim();
      }

      // TMDB-людина з тим самим ім'ям (англійською або мовою інтерфейсу); ok(true/false)
      function resolveByName(m, ok) {
        var names = [normName(m.name_en), normName(m.name)].filter(Boolean);
        var q = m.name_en || m.name;
        if (!q) return ok(false);
        searchPeople(q, function (list) {
          var hit = null;
          for (var i = 0; i < list.length && !hit; i++) {
            if (names.indexOf(normName(list[i].name)) >= 0 || names.indexOf(normName(list[i].original_name)) >= 0) hit = list[i];
          }
          if (hit) {
            m.tmdb = hit.id;
            if (hit.profile_path) m.profile_path = hit.profile_path;
            if (!m.gender) m.gender = tmdbGender(hit.gender);
          }
          ok(!!hit);
        }, function () {
          ok(false);
        });
      }
      function familyTile(m) {
        var el = actorTile({
          name: m.name,
          profile_path: m.profile_path || ''
        }, {
          sub: relSub(m)
        });
        if (!m.tmdb) el.addClass('actors-tile--plain');
        var open = function open() {
          Lampa.Router.call('actor', {
            id: m.tmdb,
            name: m.name
          });
        };
        el.on('hover:enter', function () {
          if (m.tmdb) return open();
          // ще раз спробувати знайти в TMDB (мережа могла бути недоступна під час завантаження)
          resolveByName(m, function (found) {
            if (found) open();else Lampa.Noty.show(m.name + ': ' + t('actors_rel_not_actor'));
          });
        });
        return el;
      }
      var FAMILY_WAIT = 20000; // далі не чекаємо: показуємо, що є, або прибираємо рядок

      function loadFamily(slot) {
        var fam = null;
        var rendered = false;
        var render = function render() {
          if (rendered || !screen.alive()) return;
          rendered = true;
          clearTimeout(safety);
          if (!fam || !fam.length) {
            slot.remove();
          } else {
            slot.removeClass('actors-row--loading');
            row(t('actors_row_family'), fam, familyTile, null, slot);
          }
          screen.refresh();
        };
        // запасний вихід: якщо якийсь запит на ТВ так і не відповів — рядок не висить вічно на «…»
        var safety = setTimeout(render, FAMILY_WAIT);
        personInfo(personId, function (info) {
          if (!screen.alive() || rendered) return;
          try {
            wd = info;
            if (!info) return render();
            paintMeta();
            // кнопку «Нагороди» додаємо лише коли вони є (прихована кнопка заважала б навігації)
            if (info.awards.length && buttons.pick && !buttons.awards) {
              buttons.awards = button('🏆', t('actors_awards') + ' · ' + info.awards.length, openAwards);
              buttons.pick.after(buttons.awards);
              screen.refresh();
            }
            fam = info.family;
            if (!fam.length) return render();
            // фото родичів, що мають сторінку в TMDB. Якщо TMDB id з Wikidata не прийшов
            // (запит до query.wikidata.org впав) — шукаємо людину в TMDB за точним ім'ям
            var left = 1;
            var done = function done() {
              if (--left <= 0) render();
            };
            fam.forEach(function (m) {
              left++;
              var once = false;
              var step = function step() {
                if (once) return;
                once = true;
                done();
              };
              if (m.tmdb) {
                person(m.tmdb, function (p) {
                  if (p && p.profile_path) m.profile_path = p.profile_path;
                  if (p && p.name) m.name = p.name;
                  if (p && !m.gender) m.gender = tmdbGender(p.gender);
                  step();
                }, step);
              } else {
                resolveByName(m, step);
              }
            });
            done();
          } catch (e) {
            fam = null;
            render();
          }
        });
      }

      // ---------- «Що подивитися»: найкраще непереглянуте ----------

      function pickWatch() {
        var back = Lampa.Controller.enabled().name;
        var now = today();
        var pool = cast.filter(function (c) {
          return !isNoise(c) && dateOf$1(c) && dateOf$1(c) <= now && !isSeen(c) && (c.vote_count || 0) >= 50;
        }).sort(function (a, b) {
          return (b.vote_average || 0) * Math.log(b.vote_count || 1) - (a.vote_average || 0) * Math.log(a.vote_count || 1);
        }).slice(0, 12);
        var restore = function restore() {
          Lampa.Controller.toggle(back);
        };
        if (!pool.length) return Lampa.Noty.show(t('actors_pick_none'));
        var shown = [];
        var _show = function show() {
          var rest = pool.filter(function (c) {
            return shown.indexOf(c) < 0;
          });
          if (!rest.length) {
            shown = [];
            rest = pool;
          }
          var c = rest[Math.floor(Math.random() * rest.length)];
          shown.push(c);
          var y = dateOf$1(c).slice(0, 4);
          var items = [{
            title: '▶ ' + (c.title || c.name) + ' (' + y + ')',
            subtitle: [c.media_type === 'tv' ? t('actors_filter_tv') : t('actors_filter_movie'), c.vote_average ? '⭐ ' + Math.round(c.vote_average * 10) / 10 : '', c.character || ''].filter(Boolean).join(' · '),
            action: 'open'
          }];
          if (pool.length > 1) items.push({
            title: '🎲 ' + t('actors_pick_again'),
            action: 'again'
          });
          Lampa.Select.show({
            title: t('actors_pick_title'),
            items: items,
            onSelect: function onSelect(it) {
              if (it.action === 'again') return _show();
              restore();
              Lampa.Router.call('full', {
                id: c.id,
                name: c.name,
                title: c.title,
                original_title: c.original_title,
                original_name: c.original_name || (c.media_type === 'tv' ? c.name || ' ' : undefined),
                poster_path: c.poster_path,
                source: 'tmdb'
              });
            },
            onBack: restore
          });
        };
        _show();
      }
      function openChrono() {
        Lampa.Activity.push({
          url: '',
          title: person$1.name + ' — ' + t('actors_chrono'),
          component: 'actors_chrono',
          person: {
            id: personId,
            name: person$1.name,
            birthday: person$1.birthday || '',
            deathday: person$1.deathday || ''
          },
          page: 1
        });
      }

      // ---------- рядки ----------

      function row(title, items, make, more, slot) {
        if (!items.length) {
          if (slot) slot.remove();
          return;
        }
        var wrap = $('<div class="actors-row"><div class="actors-row__head"><div class="actors-row__title"></div><div class="actors-row__count"></div></div></div>');
        wrap.find('.actors-row__title').text(title);
        wrap.find('.actors-row__count').text(items.length);
        var hs = new Lampa.Scroll({
          horizontal: true,
          step: 300
        });
        rows.push(hs);
        var line = $('<div class="actors-row__line"></div>');
        // фокус у рядку: горизонтальний скрол — до картки, вертикальний — до всього рядка
        // (зовнішній Scroll не рахує позицію елемента всередині вкладеного скролу)
        var focusIn = function focusIn(el) {
          el.on('hover:focus', function () {
            screen.setLast(el);
            hs.update(el, false);
            screen.scroll.update(wrap, true);
          });
        };
        items.slice(0, ROW_LIMIT).forEach(function (it) {
          var el = make(it);
          focusIn(el);
          line.append(el);
        });
        if (more && items.length > ROW_LIMIT) {
          var m = $('<div class="actors-more-tile selector"><div>' + escape(t('actors_all')) + ' →</div><span>' + items.length + '</span></div>');
          m.on('hover:enter', more);
          focusIn(m);
          line.append(m);
        }
        hs.append(line);
        wrap.append(hs.render());
        if (slot) slot.replaceWith(wrap);else screen.body.append(wrap);
      }

      // ---------- «Часто знімається з» (рахуємо самі: TMDB такого списку не має) ----------

      var COSTAR_WORKS = 25;
      var COSTAR_PARALLEL = 3;
      function costarTile(e) {
        var el = actorTile(e.person, {
          sub: t('actors_costar_together') + ': ' + e.count
        });
        el.attr('title', e.works.slice(0, 5).join(', '));
        el.on('hover:enter', function () {
          Lampa.Router.call('actor', {
            id: e.person.id,
            name: e.person.name,
            known_for_department: e.person.known_for_department
          });
        });
        // утримання OK — одразу спільні роботи двох акторів
        el.on('hover:long', function () {
          Lampa.Activity.push({
            url: '',
            title: person$1.name + ' + ' + e.person.name,
            component: 'actors_common',
            a: {
              id: personId,
              name: person$1.name
            },
            b: {
              id: e.person.id,
              name: e.person.name
            },
            page: 1
          });
        });
        return el;
      }
      function loadCostars(slot, works) {
        var queue = works.slice(0, COSTAR_WORKS);
        var results = [];
        var active = 0;
        var finished = false;
        if (!queue.length) return slot.remove();
        function finish() {
          if (finished || !screen.alive()) return;
          finished = true;
          var list = rankCostars(personId, results);
          slot.removeClass('actors-row--loading');
          row(t('actors_row_costars'), list, costarTile, null, slot);
          screen.refresh();
        }
        function next() {
          if (!screen.alive()) return;
          if (!queue.length) {
            if (active === 0) finish();
            return;
          }
          var c = queue.shift();
          active++;
          castOf(c, function (castList) {
            results.push({
              credit: c,
              cast: castList
            });
            active--;
            next();
          }, function () {
            active--;
            next();
          });
        }
        for (var i = 0; i < COSTAR_PARALLEL; i++) next();
      }
      function credit(c, label) {
        return workTile(c, {
          seen: isSeen(c),
          seenText: t('actors_seen'),
          label: label
        });
      }
      function photo(p) {
        var el = $('<div class="actors-photo selector"><img /></div>');
        el.find('img').attr('src', Lampa.Api.img(p.file_path, 'w300'));
        el.on('hover:enter', function () {
          Lampa.Modal.open({
            title: person$1.name,
            size: 'large',
            html: $('<div class="actors-photo-full"></div>').append($('<img />').attr('src', Lampa.Api.img(p.file_path, 'original'))),
            onBack: function onBack() {
              Lampa.Modal.close();
              Lampa.Controller.toggle('content');
            }
          });
        });
        return el;
      }
      function openFiltered() {
        Lampa.Activity.push({
          url: '',
          title: person$1.name + ' — ' + t('actors_filmography'),
          component: 'actors_filmography',
          person: personRef(),
          page: 1
        });
      }
      function build(images) {
        if (!screen.alive()) return;
        self.activity.loader(false);
        var clean = cast.filter(function (c) {
          return !isNoise(c);
        });
        var known = clean.slice().sort(function (a, b) {
          return (b.vote_count || 0) - (a.vote_count || 0);
        });
        backdrop = known[0] && known[0].backdrop_path || '';
        if (backdrop) Lampa.Background.change(Lampa.Api.img(backdrop, 'w1280'));
        screen.body.append(hero(stats(cast, isSeen)));
        var now = today();
        var upcoming = clean.filter(function (c) {
          return !dateOf$1(c) || dateOf$1(c) > now;
        }).sort(function (a, b) {
          var da = dateOf$1(a),
            db = dateOf$1(b);
          if (!da) return 1;
          if (!db) return -1;
          return da < db ? -1 : 1;
        });
        row(t('actors_row_upcoming'), upcoming, function (c) {
          return credit(c, dateOf$1(c) ? formatDate(dateOf$1(c)) : t('actors_date_tba'));
        });
        var snap = snapshots()[personId];
        var fresh = {};
        if (snap && snap.keys && snap.keys.fresh) snap.keys.fresh.forEach(function (k) {
          fresh[k] = true;
        });
        row(t('actors_row_new'), clean.filter(function (c) {
          return fresh[creditKey(c)];
        }).sort(byDateDesc), function (c) {
          return credit(c, t('actors_badge_new'));
        });
        row(t('actors_row_known'), known.slice(0, 20), function (c) {
          return credit(c);
        });

        // «Родина» з Wikidata — у фоні; рядок з'явиться, якщо дані є
        var familySlot = $('<div class="actors-row actors-row--loading"><div class="actors-row__head"><div class="actors-row__title"></div></div><div class="actors-row__loading"></div></div>');
        familySlot.find('.actors-row__title').text(t('actors_row_family'));
        familySlot.find('.actors-row__loading').text('…');
        screen.body.append(familySlot);
        loadFamily(familySlot);

        // місце під «Часто знімається з» — заповнюється у фоні, сторінка не чекає
        var costarSlot = $('<div class="actors-row actors-row--loading"><div class="actors-row__head"><div class="actors-row__title"></div></div><div class="actors-row__loading"></div></div>');
        costarSlot.find('.actors-row__title').text(t('actors_row_costars'));
        costarSlot.find('.actors-row__loading').text(t('actors_costar_loading'));
        screen.body.append(costarSlot);
        // для підрахунку — помітні ролі у відомих роботах, що вже вийшли
        var forCostars = known.filter(function (c) {
          return dateOf$1(c) && dateOf$1(c) <= today() && (typeof c.order !== 'number' || c.order < 10);
        });
        loadCostars(costarSlot, forCostars);
        var released = clean.filter(function (c) {
          return dateOf$1(c) && dateOf$1(c) <= now;
        });
        row(t('actors_filter_movie'), released.filter(function (c) {
          return c.media_type !== 'tv';
        }).sort(byDateDesc), function (c) {
          return credit(c);
        }, openFiltered);
        row(t('actors_filter_tv'), released.filter(function (c) {
          return c.media_type === 'tv';
        }).sort(byDateDesc), function (c) {
          return credit(c);
        }, openFiltered);
        row(t('actors_row_seen'), clean.filter(isSeen).sort(byDateDesc), function (c) {
          return credit(c);
        });
        row(t('actors_row_photos'), images || [], photo);
        screen.refresh();
      }
      function fail() {
        if (!screen.alive()) return;
        self.activity.loader(false);
        screen.empty(t('actors_nothing'));
        screen.refresh();
      }
      this.create = function () {
        self.activity.loader(true);
        var left = 3,
          images = [];
        var done = function done() {
          if (--left === 0) {
            if (person$1) build(images);else fail();
          }
        };
        person(personId, function (p) {
          person$1 = p;
          // біографії мовою інтерфейсу немає — беремо англійську
          // англійська версія: латинське ім'я та біографія, якщо локалізованої немає
          if (tmdbLang().indexOf('en') !== 0) {
            get('person/' + personId, {
              langs: 'en-US'
            }, function (en) {
              if (en && en.name) person$1.name_en = en.name;
              if (en && en.biography && !person$1.biography) person$1.biography = en.biography;
              done();
            }, done, 60 * 24);
          } else done();
        }, done);
        credits(personId, function (c) {
          cast = c;
          done();
        }, done);
        get('person/' + personId + '/images', {}, function (json) {
          images = (json && json.profiles || []).slice(0, 20);
          done();
        }, done, 60 * 24);
        bus.follow('change', onStore);
        return this.render();
      };
      function onStore() {
        if (buttons.sub && screen.alive()) paintButtons();
      }
      var baseDestroy = this.destroy;
      this.destroy = function () {
        bus.remove('change', onStore);
        rows.forEach(function (r) {
          r.destroy();
        });
        baseDestroy.call(self);
      };
      var baseStart = this.start;
      this.start = function () {
        if (backdrop) Lampa.Background.change(Lampa.Api.img(backdrop, 'w1280'));
        baseStart.call(self);
      };
    }

    // Підміна стандартної сторінки актора (налаштування «Власна сторінка актора»)
    function install() {
      var native = Lampa.Component.get('actor');
      if (!native || native.__actors_wrapper) return;
      Lampa.Component.add('actors_native_actor', native);
      var wrapper = function wrapper(object) {
        if (Lampa.Storage.field('actors_own_page') === false) return new native(object);
        return new ActorPage(object);
      };
      wrapper.__actors_wrapper = true;
      Lampa.Component.add('actor', wrapper);
    }

    // Підключення додаткових функцій (етап d)
    function personRef(p) {
      return {
        id: p.id,
        name: p.name,
        profile_path: p.profile_path,
        known_for_department: p.known_for_department
      };
    }
    function init$2() {
      Lampa.Component.add('actors_top', TopActors);
      Lampa.Component.add('actors_stats', ActorStats);
      Lampa.Component.add('actors_filmography', Filmography);
      Lampa.Component.add('actors_common', CommonFilms);
      Lampa.Component.add('actors_chrono', Chrono);
      addAction(function (p) {
        return {
          title: t('actors_stats'),
          run: function run() {
            Lampa.Activity.push({
              url: '',
              title: p.name + ' — ' + t('actors_stats'),
              component: 'actors_stats',
              person: personRef(p),
              page: 1
            });
          }
        };
      });
      addAction(function (p) {
        return {
          title: t('actors_filmography'),
          run: function run() {
            Lampa.Activity.push({
              url: '',
              title: p.name + ' — ' + t('actors_filmography'),
              component: 'actors_filmography',
              person: personRef(p),
              page: 1
            });
          }
        };
      });
      addAction(function (p) {
        return {
          title: t('actors_common'),
          submenu: true,
          run: function run() {
            pickSecond(personRef(p));
          }
        };
      });
      addToolbarButton(function () {
        return {
          title: t('actors_common'),
          onEnter: pickTwo
        };
      });
      addParams(params);
      init$4();
      init$3();
      install();
    }

    // Розсилка подій про акторів: дзвіночок Lampa (завжди) + Telegram напряму з ТВ (якщо підключено
    // і немає сервера; у серверному режимі сповіщення надсилає сервер). Дублі відсікаються за id.

    var KEY_SENT = 'actors_notified';
    var MAX_SENT = 400;
    function dateOf(c) {
      return c.release_date || c.first_air_date || '';
    }
    function esc(s) {
      return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }
    function key(c) {
      return (c.media_type === 'tv' ? 'tv' : 'movie') + ':' + c.id;
    }
    function fmtDate(d) {
      if (!d) return t('actors_date_tba');
      return d.slice(8, 10) + '.' + d.slice(5, 7) + '.' + d.slice(0, 4);
    }
    function already(id) {
      var sent = Lampa.Storage.get(KEY_SENT, '{}') || {};
      return !!sent[id];
    }
    function remember(id) {
      var sent = Lampa.Storage.get(KEY_SENT, '{}') || {};
      sent[id] = new Date().getTime();
      var keys = Object.keys(sent);
      if (keys.length > MAX_SENT) {
        keys.sort(function (a, b) {
          return sent[a] - sent[b];
        });
        for (var i = 0; i < keys.length - MAX_SENT; i++) delete sent[keys[i]];
      }
      Lampa.Storage.set(KEY_SENT, sent);
    }

    // ---------- тексти ----------

    function kindLabel(kind) {
      return t('actors_kind_' + kind);
    }
    function telegramText(ev) {
      var c = ev.credit;
      var title = c.title || c.name || '';
      var year = dateOf(c) ? ' (' + dateOf(c).slice(0, 4) + ')' : '';
      var lines = [kindLabel(ev.kind) + ' · <b>' + esc(ev.person.name) + '</b>', '', '<b>' + esc(title) + '</b>' + year];
      var meta = [t(c.media_type === 'tv' ? 'actors_filter_tv' : 'actors_filter_movie')];
      if (c.vote_average) meta.push('⭐ ' + (Math.round(c.vote_average * 10) / 10).toFixed(1));
      lines.push(meta.join(' · '));
      if (c.character) lines.push(t('actors_role') + ': ' + esc(c.character));
      if (ev.kind !== 'new_work') lines.push(t('actors_release_date') + ': ' + fmtDate(dateOf(c)));
      lines.push('<a href="https://www.themoviedb.org/' + (c.media_type === 'tv' ? 'tv' : 'movie') + '/' + c.id + '">TMDB</a>');
      return lines.join('\n');
    }
    function birthdayText(ev) {
      var age = ev.details && ev.details.birthday ? parseInt(ev.year, 10) - parseInt(ev.details.birthday.slice(0, 4), 10) : 0;
      return t('actors_kind_birthday') + '\n\n' + t('actors_bday_text').replace('{name}', '<b>' + esc(ev.person.name) + '</b>').replace('{age}', age || '');
    }

    // ---------- дзвіночок Lampa ----------

    function pushNotice(id, ev) {
      if (!Lampa.Notice || !Lampa.Notice.pushNotice) return;
      var notice = {
        id: id,
        from: 'actors',
        time: new Date().getTime()
      };
      if (ev.kind === 'birthday') {
        notice.title = t('actors_kind_birthday') + ': ' + ev.person.name;
        notice.text = t('actors_bday_text').replace('{name}', ev.person.name).replace('{age}', '').replace(/\s+!/, '!');
        notice.icon = ev.person.profile_path || '';
      } else {
        var c = ev.credit;
        notice.title = kindLabel(ev.kind) + ': ' + (c.title || c.name || '');
        notice.text = ev.person.name + (c.character ? ' — ' + c.character : '') + (ev.kind !== 'new_work' ? ' · ' + fmtDate(dateOf(c)) : '');
        notice.poster = c.poster_path || '';
        notice.method = c.media_type === 'tv' ? 'tv' : 'movie';
        notice.card = {
          id: c.id,
          source: 'tmdb',
          poster_path: c.poster_path,
          backdrop_path: c.backdrop_path,
          title: c.title,
          original_title: c.original_title,
          name: c.name,
          original_name: c.original_name,
          release_date: c.release_date,
          first_air_date: c.first_air_date,
          vote_average: c.vote_average
        };
        notice.author = {
          name: ev.person.name,
          img: ev.person.profile_path || '',
          text: c.character || ''
        };
      }
      try {
        Lampa.Notice.pushNotice('lampa', notice);
      } catch (e) {}
    }

    // ---------- обробка ----------

    var queue = [];
    var busy = false;
    function drain() {
      if (busy || !queue.length) return;
      busy = true;
      var ev = queue.shift();
      var id = 'actors:' + ev.person.id + ':' + (ev.kind === 'birthday' ? 'bday:' + ev.year : ev.kind + ':' + key(ev.credit));
      if (already(id)) {
        busy = false;
        return drain();
      }
      remember(id);
      pushNotice(id, ev);
      var finish = function finish() {
        busy = false;
        setTimeout(drain, 1200); // Telegram: не частіше ~1 повідомлення/с у чат
      };
      // Telegram з ТВ — лише якщо немає сервера (інакше дублювали б серверні сповіщення)
      // «Хто надсилає сповіщення»: GitHub Actions — тоді ТВ лише дзвіночок, щоб не було дублів
      if (linked$1() && !linked$2() && Lampa.Storage.field('actors_notify_by') !== 'github') {
        if (ev.kind === 'birthday') send(birthdayText(ev), finish);else if (ev.credit.poster_path) sendPhoto(Lampa.Api.img(ev.credit.poster_path, 'w500'), telegramText(ev), finish);else send(telegramText(ev), finish);
      } else finish();
    }
    function init$1() {
      bus.follow('actor_event', function (ev) {
        queue.push(ev);
        drain();
      });
      // підтвердження підписок у Telegram (серверний режим робить це на сервері)
      bus.follow('subscribe', function (e) {
        if (!linked$1() || linked$2()) return;
        var s = get$1(e.id);
        if (s) send(t('actors_bot_sub').replace('{name}', '<b>' + esc(s.name) + '</b>'));
      });
      bus.follow('unsubscribe', function (e) {
        if (!linked$1() || linked$2()) return;
        var s = null;
        var raw$1 = raw();
        for (var i = 0; i < raw$1.length; i++) if (raw$1[i].id == e.id) s = raw$1[i];
        if (s) send(t('actors_bot_unsub').replace('{name}', '<b>' + esc(s.name) + '</b>'));
      });
    }

    // Точка входу плагіна «Актори» для Lampa.

    var ICON = '<svg width="36" height="36" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">' + '<circle cx="9" cy="8" r="3.6" stroke="currentColor" stroke-width="2"/>' + '<path d="M2.5 20c0-3.6 2.9-6.2 6.5-6.2s6.5 2.6 6.5 6.2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' + '<path d="M17.5 4.5l1.1 2.2 2.4.35-1.75 1.7.42 2.4-2.17-1.14-2.17 1.14.42-2.4-1.75-1.7 2.4-.35z" fill="currentColor"/>' + '</svg>';

    // Звідки завантажено плагін (напр. https://actors.example.com/actors.js). Якщо це наш сервер,
    // адреса сервера в налаштуваннях заповниться сама. Визначаємо під час виконання скрипта.
    var SCRIPT_ORIGIN = function () {
      try {
        var s = document.currentScript && document.currentScript.src;
        var m = s && s.match(/^(https?:\/\/[^/]+)(\/.*)?\/actors\.js(\?.*)?$/i);
        return m ? m[1] + (m[2] || '') : '';
      } catch (e) {
        return '';
      }
    }();
    function detectServer() {
      if (!SCRIPT_ORIGIN || base()) return;
      var net = new Lampa.Reguest();
      net.timeout(8000);
      // це справді наш сервер, а не, наприклад, GitHub Pages?
      net.silent(SCRIPT_ORIGIN + '/health', function (json) {
        if (json && json.ok && !base()) Lampa.Storage.set('actors_server', SCRIPT_ORIGIN);
      }, function () {});
    }

    // Підказка після підписки, якщо Telegram не підключено (не частіше разу на добу)
    function tgHint() {
      bus.follow('subscribe', function () {
        if (linked()) return;
        var last = Lampa.Storage.get('actors_tg_hint_at', 0);
        var now = new Date().getTime();
        if (now - last < 24 * 3600 * 1000) return;
        Lampa.Storage.set('actors_tg_hint_at', now);
        setTimeout(function () {
          Lampa.Noty.show(t('actors_tg_hint'));
        }, 1500);
      });
    }
    function addMenu() {
      var item = $('<li class="menu__item selector" data-action="actors_my">' + '<div class="menu__ico">' + ICON + '</div>' + '<div class="menu__text">' + t('actors_title') + '</div>' + '</li>');
      item.on('hover:enter', function () {
        Lampa.Activity.push({
          url: '',
          title: t('actors_title'),
          component: 'actors_my',
          page: 1
        });
      });
      $('.menu .menu__list').eq(0).append(item);
    }
    function init() {
      register();
      $('body').append('<style id="actors-plugin-css">' + css + '</style>');
      deviceId();
      Lampa.Component.add('actors_my', MyActors);
      init$a();
      init$9();
      init$8();
      init$2();
      init$5(ICON);
      init$7();
      detectServer();
      tgHint();
      init$6();
      init$1();
      addMenu();
    }
    function start() {
      window.actors_plugin_ready = true;
      if (window.appready) init();else Lampa.Listener.follow('app', function (e) {
        if (e.type === 'ready') init();
      });
    }
    if (!window.actors_plugin_ready) start();

})();
