import { sqliteTable, text, integer, real, primaryKey, uniqueIndex, index } from 'drizzle-orm/sqlite-core'

// Пристрій Lampa (анонімний UUID з клієнта). token_hash з'являється після прив'язки Telegram.
export const devices = sqliteTable('devices', {
  id: text('id').primaryKey(),
  tokenHash: text('token_hash'),
  chatId: integer('chat_id'),
  tmdbLang: text('tmdb_lang').notNull().default('uk'),
  createdAt: integer('created_at').notNull(),
  lastSeenAt: integer('last_seen_at').notNull(),
}, (t) => [index('devices_chat_idx').on(t.chatId)])

// Налаштування Telegram-чату
export const tgUsers = sqliteTable('tg_users', {
  chatId: integer('chat_id').primaryKey(),
  lang: text('lang').notNull().default('uk'),
  digest: integer('digest', { mode: 'boolean' }).notNull().default(false),
  quietFrom: integer('quiet_from'), // година 0..23 або null
  quietTo: integer('quiet_to'),
  tz: text('tz').notNull(),
  birthdays: integer('birthdays', { mode: 'boolean' }).notNull().default(true),
  lastDigestAt: integer('last_digest_at'),
  blocked: integer('blocked', { mode: 'boolean' }).notNull().default(false),
  createdAt: integer('created_at').notNull(),
})

// Одноразові коди прив'язки
export const linkCodes = sqliteTable('link_codes', {
  code: text('code').primaryKey(),
  deviceId: text('device_id').notNull(),
  pollSecretHash: text('poll_secret_hash').notNull(),
  expiresAt: integer('expires_at').notNull(),
  chatId: integer('chat_id'),
  usedAt: integer('used_at'),
  tokenIssuedAt: integer('token_issued_at'),
})

// Підписки пристрою. deleted + updated_at — для синхронізації last-write-wins.
export const subscriptions = sqliteTable('subscriptions', {
  deviceId: text('device_id').notNull(),
  personId: integer('person_id').notNull(),
  name: text('name').notNull().default(''),
  profilePath: text('profile_path').notNull().default(''),
  favorite: integer('favorite', { mode: 'boolean' }).notNull().default(false),
  rating: integer('rating').notNull().default(0),
  addedAt: integer('added_at').notNull(),
  updatedAt: integer('updated_at').notNull(),
  deleted: integer('deleted', { mode: 'boolean' }).notNull().default(false),
}, (t) => [primaryKey({ columns: [t.deviceId, t.personId] }), index('subs_person_idx').on(t.personId)])

// Актори, за якими стежить сервер
export const persons = sqliteTable('persons', {
  id: integer('id').primaryKey(),
  name: text('name').notNull().default(''),
  profilePath: text('profile_path').notNull().default(''),
  birthday: text('birthday'), // YYYY-MM-DD
  deathday: text('deathday'),
  snapshotReady: integer('snapshot_ready', { mode: 'boolean' }).notNull().default(false),
  lastCheckedAt: integer('last_checked_at'),
  detailsCheckedAt: integer('details_checked_at'),
})

// Знімок фільмографії
export const personCredits = sqliteTable('person_credits', {
  personId: integer('person_id').notNull(),
  creditKey: text('credit_key').notNull(), // movie:603 | tv:1396
  mediaType: text('media_type').notNull(),
  tmdbId: integer('tmdb_id').notNull(),
  title: text('title').notNull().default(''),
  originalTitle: text('original_title').notNull().default(''),
  releaseDate: text('release_date'),
  character: text('character').notNull().default(''),
  castOrder: integer('cast_order'),
  voteAverage: real('vote_average').notNull().default(0),
  posterPath: text('poster_path').notNull().default(''),
  initial: integer('initial', { mode: 'boolean' }).notNull().default(false), // з першого знімка
  firstSeenAt: integer('first_seen_at').notNull(),
  announcedAt: integer('announced_at'),
  releasedAt: integer('released_at'),
}, (t) => [primaryKey({ columns: [t.personId, t.creditKey] }), index('credits_seen_idx').on(t.firstSeenAt)])

// Черга сповіщень. Унікальний індекс — захист від дублів.
export const notifications = sqliteTable('notifications', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  chatId: integer('chat_id').notNull(),
  kind: text('kind').notNull(), // new_work | announce | release | birthday
  personId: integer('person_id').notNull(),
  creditKey: text('credit_key').notNull(),
  status: text('status').notNull().default('pending'), // pending | sent | failed
  attempts: integer('attempts').notNull().default(0),
  nextAttemptAt: integer('next_attempt_at').notNull().default(0),
  createdAt: integer('created_at').notNull(),
  sentAt: integer('sent_at'),
}, (t) => [
  uniqueIndex('notif_unique').on(t.chatId, t.kind, t.personId, t.creditKey),
  index('notif_status_idx').on(t.status, t.nextAttemptAt),
])

// Кеш відповідей TMDB
export const tmdbCache = sqliteTable('tmdb_cache', {
  key: text('key').primaryKey(),
  body: text('body').notNull(),
  expiresAt: integer('expires_at').notNull(),
})
