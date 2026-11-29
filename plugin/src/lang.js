// Локалізація. Українська — мова за замовчуванням (фолбек), далі en, ru.
// Lampa.Lang.translate() при відсутньому ключі падає на 'ru', тому для власних
// рядків використовуємо t(), який падає на 'uk'.

var STRINGS = {
    actors_title:            { uk: 'Мої актори', en: 'My actors', ru: 'Мои актёры' },
    actors_plugin_name:      { uk: 'Актори', en: 'Actors', ru: 'Актёры' },
    actors_subscribe:        { uk: 'Підписатися', en: 'Subscribe', ru: 'Подписаться' },
    actors_unsubscribe:      { uk: 'Відписатися', en: 'Unsubscribe', ru: 'Отписаться' },
    actors_subscribed:       { uk: 'Ви підписалися на', en: 'Subscribed to', ru: 'Вы подписались на' },
    actors_unsubscribed:     { uk: 'Ви відписалися від', en: 'Unsubscribed from', ru: 'Вы отписались от' },
    actors_favorite:         { uk: 'Улюблений актор', en: 'Favorite actor', ru: 'Любимый актёр' },
    actors_favorite_set:     { uk: 'Зробити улюбленим', en: 'Make favorite', ru: 'Сделать любимым' },
    actors_favorite_unset:   { uk: 'Прибрати з улюблених', en: 'Remove from favorite', ru: 'Убрать из любимых' },
    actors_rate:             { uk: 'Моя оцінка', en: 'My rating', ru: 'Моя оценка' },
    actors_rate_none:        { uk: 'Без оцінки', en: 'No rating', ru: 'Без оценки' },
    actors_best:             { uk: 'Найкращий актор для мене', en: 'My best actor', ru: 'Лучший актёр для меня' },
    actors_empty:            { uk: 'Ви ще ні на кого не підписані. Відкрийте сторінку актора й натисніть «Підписатися».', en: 'No subscriptions yet. Open an actor page and press "Subscribe".', ru: 'Вы ещё ни на кого не подписаны. Откройте страницу актёра и нажмите «Подписаться».' },
    actors_sort:             { uk: 'Сортування', en: 'Sort', ru: 'Сортировка' },
    actors_sort_name:        { uk: 'За ім\'ям', en: 'By name', ru: 'По имени' },
    actors_sort_date:        { uk: 'За датою підписки', en: 'By subscription date', ru: 'По дате подписки' },
    actors_sort_new:         { uk: 'За новими роботами', en: 'By new works', ru: 'По новым работам' },
    actors_sort_rating:      { uk: 'За моєю оцінкою', en: 'By my rating', ru: 'По моей оценке' },
    actors_new_works:        { uk: 'нових', en: 'new', ru: 'новых' },
    actors_open:             { uk: 'Відкрити сторінку', en: 'Open page', ru: 'Открыть страницу' },
    actors_actions:          { uk: 'Дії', en: 'Actions', ru: 'Действия' },
    actors_long_hint:        { uk: 'Утримуйте OK на акторі для підписки', en: 'Hold OK on an actor to subscribe', ru: 'Удерживайте OK на актёре для подписки' },

    actors_own_page:         { uk: 'Власна сторінка актора', en: 'Custom actor page', ru: 'Собственная страница актёра' },
    actors_own_page_descr:   { uk: 'Відкривати актора на сторінці плагіна замість стандартної', en: 'Open actors in the plugin page instead of the standard one', ru: 'Открывать актёра на странице плагина вместо стандартной' },
    actors_dept_acting:      { uk: 'Актор', en: 'Actor', ru: 'Актёр' },
    actors_dept_directing:   { uk: 'Режисер', en: 'Director', ru: 'Режиссёр' },
    actors_dept_writing:     { uk: 'Сценарист', en: 'Writer', ru: 'Сценарист' },
    actors_dept_production:  { uk: 'Продюсер', en: 'Producer', ru: 'Продюсер' },
    actors_rate_do:          { uk: 'Оцінити', en: 'Rate', ru: 'Оценить' },
    actors_bio:              { uk: 'Біографія', en: 'Biography', ru: 'Биография' },
    actors_bio_empty:        { uk: 'Біографії поки немає', en: 'No biography yet', ru: 'Биографии пока нет' },
    actors_filters:          { uk: 'Фільтри', en: 'Filters', ru: 'Фильтры' },
    actors_classic:          { uk: 'Класична сторінка', en: 'Classic page', ru: 'Классическая страница' },
    actors_chip_works:       { uk: 'робіт', en: 'works', ru: 'работ' },
    actors_chip_seen:        { uk: 'бачили', en: 'seen', ru: 'видели' },
    actors_chip_upcoming:    { uk: 'анонсів', en: 'upcoming', ru: 'анонсов' },
    actors_row_upcoming:     { uk: 'Скоро вийде', en: 'Coming soon', ru: 'Скоро выйдет' },
    actors_row_new:          { uk: 'Нове для вас', en: 'New for you', ru: 'Новое для вас' },
    actors_row_known:        { uk: 'Найвідоміші', en: 'Known for', ru: 'Самые известные' },
    actors_row_seen:         { uk: 'Ви вже бачили', en: 'You have seen', ru: 'Вы уже видели' },
    actors_row_photos:       { uk: 'Фото', en: 'Photos', ru: 'Фото' },
    actors_date_tba:         { uk: 'Дата невідома', en: 'Date TBA', ru: 'Дата неизвестна' },
    actors_badge_new:        { uk: 'Нове', en: 'New', ru: 'Новое' },
    actors_all:              { uk: 'Усі', en: 'All', ru: 'Все' },
    actors_row_costars:      { uk: 'Часто знімається з', en: 'Often works with', ru: 'Часто снимается с' },
    actors_costar_together:  { uk: 'разом', en: 'together', ru: 'вместе' },
    actors_costar_loading:   { uk: 'Рахуємо спільні роботи…', en: 'Counting shared works…', ru: 'Считаем совместные работы…' },
    actors_top:              { uk: 'Топ акторів', en: 'Top actors', ru: 'Топ актёров' },
    actors_top_day:          { uk: 'Тренд дня', en: 'Trending today', ru: 'Тренд дня' },
    actors_top_week:         { uk: 'Тренд тижня', en: 'Trending this week', ru: 'Тренд недели' },
    actors_top_popular:      { uk: 'Популярні', en: 'Popular', ru: 'Популярные' },
    actors_top_mine:         { uk: 'Мій рейтинг', en: 'My ranking', ru: 'Мой рейтинг' },
    actors_more:             { uk: 'Ще', en: 'More', ru: 'Ещё' },

    actors_feed:             { uk: 'Нове від моїх акторів', en: 'New from my actors', ru: 'Новое от моих актёров' },
    actors_common:           { uk: 'Спільні фільми', en: 'Films together', ru: 'Совместные фильмы' },
    actors_common_pick:      { uk: 'Оберіть другого актора', en: 'Pick a second actor', ru: 'Выберите второго актёра' },
    actors_common_none:      { uk: 'Спільних робіт не знайдено', en: 'No shared works found', ru: 'Совместных работ не найдено' },
    actors_common_need_two:  { uk: 'Потрібно щонайменше дві підписки', en: 'At least two subscriptions are needed', ru: 'Нужно минимум две подписки' },
    actors_stats:            { uk: 'Статистика актора', en: 'Actor statistics', ru: 'Статистика актёра' },
    actors_stats_works:      { uk: 'Кількість робіт', en: 'Works', ru: 'Количество работ' },
    actors_stats_movies:     { uk: 'Фільмів', en: 'Movies', ru: 'Фильмов' },
    actors_stats_tv:         { uk: 'Серіалів', en: 'TV shows', ru: 'Сериалов' },
    actors_stats_avg:        { uk: 'Середній рейтинг TMDB', en: 'Average TMDB rating', ru: 'Средний рейтинг TMDB' },
    actors_stats_best:       { uk: 'Найкращий фільм', en: 'Best film', ru: 'Лучший фильм' },
    actors_stats_latest:     { uk: 'Найновіша робота', en: 'Latest work', ru: 'Новейшая работа' },
    actors_stats_years:      { uk: 'Роки активності', en: 'Years active', ru: 'Годы активности' },
    actors_stats_seen:       { uk: 'Ви бачили', en: 'You have seen', ru: 'Вы видели' },
    actors_filmography:      { uk: 'Фільмографія з фільтрами', en: 'Filtered filmography', ru: 'Фильмография с фильтрами' },
    actors_filter_type:      { uk: 'Тип', en: 'Type', ru: 'Тип' },
    actors_filter_all:       { uk: 'Усі', en: 'All', ru: 'Все' },
    actors_filter_movie:     { uk: 'Фільми', en: 'Movies', ru: 'Фильмы' },
    actors_filter_tv:        { uk: 'Серіали', en: 'TV shows', ru: 'Сериалы' },
    actors_filter_years:     { uk: 'Роки', en: 'Years', ru: 'Годы' },
    actors_filter_rating:    { uk: 'Мінімальний рейтинг', en: 'Minimum rating', ru: 'Минимальный рейтинг' },
    actors_filter_lead:      { uk: 'Тільки головні ролі', en: 'Leading roles only', ru: 'Только главные роли' },
    actors_filter_any:       { uk: 'Будь-які', en: 'Any', ru: 'Любые' },
    actors_filter_yes:       { uk: 'Так', en: 'Yes', ru: 'Да' },
    actors_filter_no:        { uk: 'Ні', en: 'No', ru: 'Нет' },
    actors_seen:             { uk: 'Бачили', en: 'Seen', ru: 'Видели' },
    actors_nothing:          { uk: 'Нічого не знайдено', en: 'Nothing found', ru: 'Ничего не найдено' },

    actors_settings:         { uk: 'Актори', en: 'Actors', ru: 'Актёры' },
    actors_server:           { uk: 'Адреса сервера', en: 'Server address', ru: 'Адрес сервера' },
    actors_server_descr:     { uk: 'Потрібна лише для Telegram-сповіщень і синхронізації', en: 'Needed only for Telegram notifications and sync', ru: 'Нужен только для Telegram-уведомлений и синхронизации' },
    actors_tg_connect:       { uk: 'Підключити Telegram', en: 'Connect Telegram', ru: 'Подключить Telegram' },
    actors_tg_connected:     { uk: 'Telegram підключено', en: 'Telegram connected', ru: 'Telegram подключён' },
    actors_tg_disconnect:    { uk: 'Відключити Telegram на цьому пристрої', en: 'Disconnect Telegram on this device', ru: 'Отключить Telegram на этом устройстве' },
    actors_tg_scan:          { uk: 'Відскануйте QR-код телефоном або відкрийте посилання', en: 'Scan the QR code with your phone or open the link', ru: 'Отсканируйте QR-код телефоном или откройте ссылку' },
    actors_tg_text:          { uk: 'Бот надішле підтвердження, а це вікно закриється автоматично. Код діє 10 хвилин.', en: 'The bot will confirm and this window will close automatically. The code is valid for 10 minutes.', ru: 'Бот пришлёт подтверждение, а это окно закроется автоматически. Код действует 10 минут.' },
    actors_tg_code:          { uk: 'Або надішліть боту цей код:', en: 'Or send this code to the bot:', ru: 'Или отправьте боту этот код:' },
    actors_tg_steps:         { uk: '1. Відскануйте QR-код камерою телефона\n2. Відкриється бот @{bot} у Telegram — натисніть «Start»\n3. Якщо бот лише привітався — надішліть йому код нижче\n\nПісля підключення бот надсилатиме сповіщення про нові ролі, анонси, релізи й дні народження ваших акторів, а також підтверджуватиме кожну підписку.', en: '1. Scan the QR code with your phone camera\n2. The bot @{bot} opens in Telegram — press Start\n3. If the bot only says hello — send it the code below\n\nOnce connected, the bot will notify you about new roles, announcements, releases and birthdays of your actors, and confirm every subscription.', ru: '1. Отсканируйте QR-код камерой телефона\n2. Откроется бот @{bot} в Telegram — нажмите «Start»\n3. Если бот только поздоровался — отправьте ему код ниже\n\nПосле подключения бот будет присылать уведомления о новых ролях, анонсах, релизах и днях рождения ваших актёров, а также подтверждать каждую подписку.' },
    actors_tg_banner:        { uk: 'Отримуйте сповіщення в Telegram про нові ролі, анонси й релізи ваших акторів', en: 'Get Telegram notifications about new roles, announcements and releases of your actors', ru: 'Получайте уведомления в Telegram о новых ролях, анонсах и релизах ваших актёров' },
    actors_tg_banner_on:     { uk: 'Telegram підключено — сповіщення приходять у бот', en: 'Telegram connected — notifications go to the bot', ru: 'Telegram подключён — уведомления приходят в бот' },
    actors_tg_hint:          { uk: 'Порада: підключіть Telegram (Налаштування → Актори), щоб бот повідомляв про нові ролі', en: 'Tip: connect Telegram (Settings → Actors) to get notified about new roles', ru: 'Совет: подключите Telegram (Настройки → Актёры), чтобы бот сообщал о новых ролях' },
    actors_tg_connect_descr: { uk: 'QR-код → бот у Telegram → сповіщення про нові ролі, анонси, релізи й дні народження', en: 'QR code → Telegram bot → notifications about new roles, announcements, releases and birthdays', ru: 'QR-код → бот в Telegram → уведомления о новых ролях, анонсах, релизах и днях рождения' },
    actors_tg_expired:       { uk: 'Код прострочено, спробуйте ще раз', en: 'Code expired, try again', ru: 'Код истёк, попробуйте ещё раз' },
    actors_tg_no_server:     { uk: 'Спершу вкажіть адресу сервера', en: 'Set the server address first', ru: 'Сначала укажите адрес сервера' },
    actors_server_error:     { uk: 'Сервер недоступний', en: 'Server unavailable', ru: 'Сервер недоступен' },
    actors_sync_now:         { uk: 'Синхронізувати зараз', en: 'Sync now', ru: 'Синхронизировать сейчас' },
    actors_synced:           { uk: 'Синхронізовано', en: 'Synced', ru: 'Синхронизировано' },
    actors_hide_cub:         { uk: 'Приховати кнопку підписки CUB', en: 'Hide CUB subscribe button', ru: 'Скрыть кнопку подписки CUB' },
    actors_hide_cub_descr:   { uk: 'Вбудована кнопка Lampa працює лише з CUB Premium', en: 'The built-in Lampa button requires CUB Premium', ru: 'Встроенная кнопка Lampa работает только с CUB Premium' },
    actors_birthday:         { uk: 'Сповіщати про дні народження', en: 'Birthday notifications', ru: 'Уведомлять о днях рождения' },
    actors_main_rows:        { uk: 'Блоки на головній', en: 'Rows on the home screen', ru: 'Блоки на главной' },
    actors_export:           { uk: 'Експорт підписок (JSON)', en: 'Export subscriptions (JSON)', ru: 'Экспорт подписок (JSON)' },
    actors_export_done:      { uk: 'JSON скопійовано в буфер обміну', en: 'JSON copied to clipboard', ru: 'JSON скопирован в буфер обмена' },
    actors_export_tg:        { uk: 'Також надіслано в Telegram', en: 'Also sent to Telegram', ru: 'Также отправлено в Telegram' },
    actors_import:           { uk: 'Імпорт підписок (JSON)', en: 'Import subscriptions (JSON)', ru: 'Импорт подписок (JSON)' },
    actors_import_done:      { uk: 'Імпортовано підписок:', en: 'Subscriptions imported:', ru: 'Импортировано подписок:' },
    actors_import_error:     { uk: 'Невірний JSON', en: 'Invalid JSON', ru: 'Неверный JSON' },
    actors_device:           { uk: 'ID пристрою', en: 'Device ID', ru: 'ID устройства' }
}

function code() {
    var c = (window.Lampa && Lampa.Storage) ? Lampa.Storage.get('language', 'uk') : 'uk'
    return typeof c === 'string' ? c : 'uk'
}

export function t(key) {
    var s = STRINGS[key]
    if (!s) return Lampa.Lang.translate(key)
    return s[code()] || s.uk || s.en || key
}

export function register() {
    Lampa.Lang.add(STRINGS)
}

// Мова TMDB з налаштувань Lampa (напр. 'uk', 'en', 'ru')
export function tmdbLang() {
    return Lampa.Storage.field('tmdb_lang') || code()
}
