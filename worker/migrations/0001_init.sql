-- Користувачі Telegram (приватний чат = id користувача)
CREATE TABLE users (
  chat_id INTEGER PRIMARY KEY,
  lang TEXT NOT NULL DEFAULT 'uk',
  blocked INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);

-- Пристрої Lampa; зберігається лише SHA-256 від токена пристрою
CREATE TABLE devices (
  id TEXT PRIMARY KEY,
  token_hash TEXT,
  chat_id INTEGER,
  created_at INTEGER NOT NULL,
  last_seen_at INTEGER NOT NULL
);
CREATE INDEX devices_chat ON devices(chat_id);

-- Одноразові коди прив'язки (10 хв), секрет опитування — лише хеш
CREATE TABLE link_codes (
  code TEXT PRIMARY KEY,
  device_id TEXT NOT NULL,
  poll_secret_hash TEXT NOT NULL,
  expires_at INTEGER NOT NULL,
  chat_id INTEGER,
  used_at INTEGER,
  token_issued_at INTEGER
);

-- Підписки пристрою (last-write-wins за updated_at, deleted — «надгробок»)
CREATE TABLE subscriptions (
  device_id TEXT NOT NULL,
  person_id INTEGER NOT NULL,
  name TEXT NOT NULL DEFAULT '',
  profile_path TEXT NOT NULL DEFAULT '',
  favorite INTEGER NOT NULL DEFAULT 0,
  rating INTEGER NOT NULL DEFAULT 0,
  added_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  deleted INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (device_id, person_id)
);
CREATE INDEX subs_person ON subscriptions(person_id);

-- Обмеження частоти запитів (фіксоване вікно)
CREATE TABLE rate (
  key TEXT PRIMARY KEY,
  count INTEGER NOT NULL,
  reset_at INTEGER NOT NULL
);
