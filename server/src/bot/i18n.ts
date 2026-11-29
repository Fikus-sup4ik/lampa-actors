export type Lang = 'uk' | 'en'

const dict = {
  start_hello: {
    uk: '👋 Привіт! Я надсилаю сповіщення про нові роботи акторів, на яких ви підписані в Lampa.\n\nЩоб підключити пристрій, відкрийте в Lampa: Налаштування → Актори → «Підключити Telegram» і відскануйте QR-код.\n\nЯкщо після QR-коду бачите це повідомлення — просто надішліть сюди код з екрана Lampa (12 символів).',
    en: '👋 Hi! I notify you about new works of the actors you follow in Lampa.\n\nTo connect a device open Lampa: Settings → Actors → "Connect Telegram" and scan the QR code.\n\nIf you see this message after scanning — just send the code shown in Lampa (12 characters).',
  },
  link_ok: {
    uk: '✅ Пристрій підключено!\n\nЗараз підтягну ваші підписки з Lampa — прийде окреме повідомлення зі списком акторів. Далі я надсилатиму:\n🎬 нові ролі з постером і рейтингом\n📢 анонси та 🍿 день релізу\n🎂 дні народження акторів\n\nПерший знімок фільмографії робиться мовчки — повідомлення прийдуть лише про справді нові роботи.\n/help — список команд',
    en: '✅ Device connected!\n\nI will now pull your subscriptions from Lampa — a separate message with the list will follow. Then I will send:\n🎬 new roles with poster and rating\n📢 announcements and 🍿 release day\n🎂 actor birthdays\n\nThe first filmography snapshot is silent — you will only get truly new works.\n/help — commands',
  },
  subs_added_one: {
    uk: '🔔 Підписка: <b>{name}</b>\nПовідомлятиму про нові ролі, анонси й релізи.',
    en: '🔔 Following <b>{name}</b>\nI will notify you about new roles, announcements and releases.',
  },
  subs_added_many: {
    uk: '🔔 Підписки з Lampa ({n}):\n{list}\n\nПовідомлятиму про нові ролі, анонси й релізи цих акторів.',
    en: '🔔 Subscriptions from Lampa ({n}):\n{list}\n\nI will notify you about new roles, announcements and releases.',
  },
  subs_removed_one: {
    uk: '🔕 Відписка: <b>{name}</b>. Більше не повідомлятиму про цього актора.',
    en: '🔕 Unfollowed <b>{name}</b>. No more notifications about this actor.',
  },
  subs_removed_many: {
    uk: '🔕 Відписки ({n}):\n{list}',
    en: '🔕 Unfollowed ({n}):\n{list}',
  },
  subs_more: { uk: '…і ще {n}', en: '…and {n} more' },
  link_not_found: { uk: '❌ Код не знайдено. Згенеруйте новий у Lampa.', en: '❌ Code not found. Generate a new one in Lampa.' },
  link_expired: { uk: '⌛ Код прострочено. Згенеруйте новий у Lampa.', en: '⌛ The code has expired. Generate a new one in Lampa.' },
  link_used: { uk: '❌ Цей код уже використано іншим акаунтом.', en: '❌ This code was already used by another account.' },
  help: {
    uk: 'Команди:\n/list — мої актори\n/unsubscribe — відписатися від актора\n/digest on|off — один дайджест на день\n/quiet 23-08 — тихі години (/quiet off — вимкнути)\n/tz Europe/Kyiv — часовий пояс\n/birthdays on|off — дні народження акторів\n/lang uk|en — мова\n/export — JSON-бекап підписок\n/status — поточні налаштування',
    en: 'Commands:\n/list — my actors\n/unsubscribe — unfollow an actor\n/digest on|off — one daily digest\n/quiet 23-08 — quiet hours (/quiet off to disable)\n/tz Europe/Kyiv — time zone\n/birthdays on|off — actor birthdays\n/lang uk|en — language\n/export — JSON backup of subscriptions\n/status — current settings',
  },
  not_linked: {
    uk: 'Спершу підключіть пристрій: Lampa → Налаштування → Актори → «Підключити Telegram».',
    en: 'Connect a device first: Lampa → Settings → Actors → "Connect Telegram".',
  },
  list_empty: { uk: 'У вас немає підписок. Додайте акторів у Lampa.', en: 'You have no subscriptions. Add actors in Lampa.' },
  list_title: { uk: '🎭 Ваші актори ({n}):', en: '🎭 Your actors ({n}):' },
  unsub_pick: { uk: 'Оберіть актора, щоб відписатися:', en: 'Pick an actor to unfollow:' },
  unsub_done: { uk: '🔕 Ви відписалися від {name}. На ТВ зміна з\'явиться після синхронізації.', en: '🔕 Unfollowed {name}. The TV will pick it up on next sync.' },
  unsub_not_found: { uk: 'Актора не знайдено серед підписок.', en: 'Actor not found among subscriptions.' },
  digest_on: { uk: '📰 Дайджест увімкнено: одне повідомлення на день о {h}:00.', en: '📰 Digest on: one message a day at {h}:00.' },
  digest_off: { uk: '🔔 Дайджест вимкнено: повідомлення надходитимуть одразу.', en: '🔔 Digest off: notifications will arrive immediately.' },
  digest_usage: { uk: 'Використання: /digest on або /digest off', en: 'Usage: /digest on or /digest off' },
  quiet_set: { uk: '🌙 Тихі години: {from}:00–{to}:00 ({tz}). У цей час повідомлення чекатимуть.', en: '🌙 Quiet hours: {from}:00–{to}:00 ({tz}). Messages will wait during this time.' },
  quiet_off: { uk: '🔊 Тихі години вимкнено.', en: '🔊 Quiet hours disabled.' },
  quiet_usage: { uk: 'Використання: /quiet 23-08 або /quiet off', en: 'Usage: /quiet 23-08 or /quiet off' },
  tz_set: { uk: '🕒 Часовий пояс: {tz}', en: '🕒 Time zone: {tz}' },
  tz_bad: { uk: 'Невідомий часовий пояс. Приклад: /tz Europe/Kyiv', en: 'Unknown time zone. Example: /tz Europe/Kyiv' },
  lang_set: { uk: '🇺🇦 Мову змінено на українську.', en: '🇬🇧 Language set to English.' },
  lang_usage: { uk: 'Використання: /lang uk або /lang en', en: 'Usage: /lang uk or /lang en' },
  birthdays_on: { uk: '🎂 Сповіщення про дні народження увімкнено.', en: '🎂 Birthday notifications on.' },
  birthdays_off: { uk: '🎂 Сповіщення про дні народження вимкнено.', en: '🎂 Birthday notifications off.' },
  status: {
    uk: 'Налаштування:\nМова: {lang}\nДайджест: {digest}\nТихі години: {quiet}\nЧасовий пояс: {tz}\nДні народження: {bd}\nПристроїв: {devices}',
    en: 'Settings:\nLanguage: {lang}\nDigest: {digest}\nQuiet hours: {quiet}\nTime zone: {tz}\nBirthdays: {bd}\nDevices: {devices}',
  },
  on: { uk: 'увімк.', en: 'on' },
  off: { uk: 'вимк.', en: 'off' },
  export_caption: { uk: '💾 Бекап підписок ({n}). Імпорт: Lampa → Налаштування → Актори → «Імпорт».', en: '💾 Subscriptions backup ({n}). Import: Lampa → Settings → Actors → "Import".' },

  // сповіщення
  kind_new_work: { uk: '🎬 Нова робота', en: '🎬 New work' },
  kind_announce: { uk: '📢 Анонс', en: '📢 Announced' },
  kind_release: { uk: '🍿 Вже вийшло', en: '🍿 Out now' },
  kind_birthday: { uk: '🎂 День народження', en: '🎂 Birthday' },
  type_movie: { uk: 'Фільм', en: 'Movie' },
  type_tv: { uk: 'Серіал', en: 'TV series' },
  role: { uk: 'Роль', en: 'Role' },
  release_date: { uk: 'Дата релізу', en: 'Release date' },
  date_tba: { uk: 'дата невідома', en: 'date TBA' },
  rating: { uk: 'Рейтинг', en: 'Rating' },
  birthday_text: { uk: 'Сьогодні {name} святкує {age}-річчя! 🎉', en: 'Today {name} turns {age}! 🎉' },
  birthday_text_noage: { uk: 'Сьогодні в {name} день народження! 🎉', en: 'Today is {name}\'s birthday! 🎉' },
  digest_title: { uk: '📰 Дайджест від ваших акторів ({n})', en: '📰 Digest from your actors ({n})' },
} as const

export type Key = keyof typeof dict

export function tr(lang: string, key: Key, vars: Record<string, string | number> = {}): string {
  const l: Lang = lang === 'en' ? 'en' : 'uk'
  let s: string = dict[key][l]
  for (const [k, v] of Object.entries(vars)) s = s.split('{' + k + '}').join(String(v))
  return s
}
