import { z } from 'zod'

const schema = z.object({
  BOT_TOKEN: z.string().min(10, 'BOT_TOKEN is required'),
  BOT_USERNAME: z.string().optional(), // якщо порожньо — береться з getMe
  // Джерело фільмографій: TMDB (якщо є ключ) або Trakt (лише Client ID). Потрібне хоча б одне.
  TMDB_API_KEY: z.string().optional().transform((v) => (v && v.length >= 10 && !/^REPLACE/i.test(v) ? v : undefined)),
  TRAKT_CLIENT_ID: z.string().optional().transform((v) => (v && v.length >= 10 ? v : undefined)),
  TRAKT_RATE_PER_10S: z.coerce.number().min(1).default(15),
  TMDB_LANG: z.string().default('uk-UA'),
  DATABASE_PATH: z.string().default('./data/actors.db'),
  PORT: z.coerce.number().default(8080),
  HOST: z.string().default('0.0.0.0'),
  CORS_ORIGIN: z.string().default('*'),
  CHECK_INTERVAL_HOURS: z.coerce.number().min(1).max(24).default(6),
  DEFAULT_TZ: z.string().default('Europe/Kyiv'),
  DIGEST_HOUR: z.coerce.number().min(0).max(23).default(10),
  NEW_WORK_MAX_AGE_DAYS: z.coerce.number().min(0).default(365),
  TMDB_RATE_PER_10S: z.coerce.number().min(1).default(35),
  PLUGIN_FILE: z.string().default('../plugin/dist/actors.js'),
  LOG_LEVEL: z.string().default('info'),
  // Лише для локальної розробки: не підключатися до Telegram, повідомлення писати в лог
  BOT_DISABLED: z.enum(['0', '1', 'true', 'false']).default('0').transform((v) => v === '1' || v === 'true'),
})

export type Config = z.infer<typeof schema>

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const parsed = schema.safeParse(env)
  if (!parsed.success) {
    const msg = parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('\n')
    throw new Error('Invalid configuration:\n' + msg)
  }
  if (!parsed.data.TMDB_API_KEY && !parsed.data.TRAKT_CLIENT_ID) {
    throw new Error('Invalid configuration:\nset TMDB_API_KEY or TRAKT_CLIENT_ID (source of filmographies)')
  }
  return parsed.data
}
