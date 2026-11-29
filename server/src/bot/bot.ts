import { Bot, InlineKeyboard, InputFile, GrammyError, type Context } from 'grammy'
import { autoRetry } from '@grammyjs/auto-retry'
import { eq, count } from 'drizzle-orm'
import type { DB } from '../db/client.js'
import type { Config } from '../config.js'
import { devices, tgUsers } from '../db/schema.js'
import { consumeLinkCode } from '../core/link.js'
import { listForChat, unsubscribeChat, listForDevice } from '../core/subscriptions.js'
import { parseQuiet, isValidTz } from '../core/quiet.js'
import { tr } from './i18n.js'

// одноразовий код прив'язки (див. core/ids.ts randomCode)
const LINK_CODE_RE = /^[A-Za-z0-9]{12}$/

export function createBot(db: DB, config: Config) {
  const bot = new Bot(config.BOT_TOKEN)
  // автоматичні повтори при 429 (flood wait) і мережевих збоях
  bot.api.config.use(autoRetry({ maxRetryAttempts: 3, maxDelaySeconds: 60 }))

  const user = (chatId: number) => db.select().from(tgUsers).where(eq(tgUsers.chatId, chatId)).get()
  const langOf = (ctx: Context) => {
    const u = ctx.chat ? user(ctx.chat.id) : undefined
    if (u) return u.lang
    return ctx.from?.language_code === 'en' ? 'en' : 'uk'
  }
  const setUser = (chatId: number, set: Partial<typeof tgUsers.$inferInsert>) =>
    db.update(tgUsers).set(set).where(eq(tgUsers.chatId, chatId)).run()

  // лог вхідних оновлень: лише тип, чат і назва команди (без тексту повідомлень)
  bot.use(async (ctx, next) => {
    const text = ctx.message?.text || ''
    const cmd = text.startsWith('/') ? text.split(/\s/)[0] : ''
    const hasArg = cmd && text.trim().length > cmd.length
    console.log(`[bot] update chat=${ctx.chat?.id ?? '-'} type=${ctx.chat?.type ?? '-'} ${cmd ? `cmd=${cmd}${hasArg ? ' +arg' : ''}` : ctx.callbackQuery ? 'callback' : 'message'}`)
    await next()
  })

  // лише приватні чати
  bot.use(async (ctx, next) => {
    if (ctx.chat && ctx.chat.type !== 'private') return
    await next()
  })

  async function linkWithCode(ctx: Context, code: string) {
    const lang = langOf(ctx)
    const chatId = ctx.chat!.id
    const res = consumeLinkCode(db, code, chatId, { tz: config.DEFAULT_TZ, lang })
    if (!res.ok) {
      const key = res.reason === 'expired' ? 'link_expired' : res.reason === 'used' ? 'link_used' : 'link_not_found'
      return ctx.reply(tr(lang, key))
    }
    const n = listForDevice(db, res.deviceId).filter((s) => !s.deleted).length
    return ctx.reply(tr(user(chatId)?.lang || lang, 'link_ok', { n }))
  }

  bot.command(['start', 'link'], async (ctx) => {
    const code = (ctx.match || '').trim()
    const lang = langOf(ctx)
    if (!code) return ctx.reply(tr(lang, 'start_hello'))
    if (!LINK_CODE_RE.test(code)) return ctx.reply(tr(lang, 'link_not_found'))
    return linkWithCode(ctx, code)
  })

  // Запасний шлях: деякі клієнти Telegram не передають параметр deep-link
  // (чат уже існує, посилання відкрито через браузер) — код можна надіслати текстом
  bot.on('message:text', async (ctx, next) => {
    const text = ctx.message.text.trim()
    if (text.startsWith('/') || !LINK_CODE_RE.test(text)) return next()
    return linkWithCode(ctx, text)
  })

  bot.command('help', (ctx) => ctx.reply(tr(langOf(ctx), 'help')))

  // команди нижче потребують прив'язки
  const requireLinked = async (ctx: Context) => {
    const u = ctx.chat ? user(ctx.chat.id) : undefined
    if (!u) {
      await ctx.reply(tr(langOf(ctx), 'not_linked'))
      return null
    }
    return u
  }

  bot.command('list', async (ctx) => {
    const u = await requireLinked(ctx)
    if (!u) return
    const list = listForChat(db, u.chatId)
    if (!list.length) return ctx.reply(tr(u.lang, 'list_empty'))
    const lines = list.map((s, i) => {
      const star = s.favorite ? '⭐ ' : ''
      const rate = s.rating ? ` — ${s.rating}/10` : ''
      return `${i + 1}. ${star}<a href="https://www.themoviedb.org/person/${s.id}">${esc(s.name)}</a>${rate}`
    })
    return sendLong(ctx, tr(u.lang, 'list_title', { n: list.length }) + '\n\n' + lines.join('\n'))
  })

  bot.command('unsubscribe', async (ctx) => {
    const u = await requireLinked(ctx)
    if (!u) return
    const list = listForChat(db, u.chatId)
    if (!list.length) return ctx.reply(tr(u.lang, 'list_empty'))
    const arg = (ctx.match || '').trim().toLowerCase()
    if (arg) {
      const found = list.find((s) => String(s.id) === arg || s.name.toLowerCase() === arg)
        || list.find((s) => s.name.toLowerCase().includes(arg))
      if (!found) return ctx.reply(tr(u.lang, 'unsub_not_found'))
      unsubscribeChat(db, u.chatId, found.id)
      return ctx.reply(tr(u.lang, 'unsub_done', { name: found.name }))
    }
    const kb = new InlineKeyboard()
    list.slice(0, 90).forEach((s, i) => {
      kb.text((s.favorite ? '⭐ ' : '') + s.name, `unsub:${s.id}`)
      if (i % 2 === 1) kb.row()
    })
    return ctx.reply(tr(u.lang, 'unsub_pick'), { reply_markup: kb })
  })

  bot.callbackQuery(/^unsub:(\d+)$/, async (ctx) => {
    const chatId = ctx.chat?.id
    const u = chatId ? user(chatId) : undefined
    if (!u) return ctx.answerCallbackQuery()
    const id = Number(ctx.match[1])
    const found = listForChat(db, u.chatId).find((s) => s.id === id)
    unsubscribeChat(db, u.chatId, id)
    await ctx.answerCallbackQuery({ text: tr(u.lang, 'unsub_done', { name: found?.name || String(id) }).slice(0, 190) })
    // оновлюємо клавіатуру без відписаного актора
    const rest = listForChat(db, u.chatId)
    const kb = new InlineKeyboard()
    rest.slice(0, 90).forEach((s, i) => {
      kb.text((s.favorite ? '⭐ ' : '') + s.name, `unsub:${s.id}`)
      if (i % 2 === 1) kb.row()
    })
    await ctx.editMessageReplyMarkup({ reply_markup: rest.length ? kb : undefined }).catch(() => {})
  })

  bot.command('digest', async (ctx) => {
    const u = await requireLinked(ctx)
    if (!u) return
    const a = (ctx.match || '').trim().toLowerCase()
    if (a !== 'on' && a !== 'off') return ctx.reply(tr(u.lang, 'digest_usage'))
    // при ввімкненні вважаємо, що сьогоднішній дайджест ще не надсилався
    setUser(u.chatId, { digest: a === 'on' })
    return ctx.reply(tr(u.lang, a === 'on' ? 'digest_on' : 'digest_off', { h: String(config.DIGEST_HOUR).padStart(2, '0') }))
  })

  bot.command('quiet', async (ctx) => {
    const u = await requireLinked(ctx)
    if (!u) return
    const q = parseQuiet(ctx.match || '')
    if (!q) return ctx.reply(tr(u.lang, 'quiet_usage'))
    if (q === 'off') {
      setUser(u.chatId, { quietFrom: null, quietTo: null })
      return ctx.reply(tr(u.lang, 'quiet_off'))
    }
    setUser(u.chatId, { quietFrom: q.from, quietTo: q.to })
    return ctx.reply(tr(u.lang, 'quiet_set', { from: pad(q.from), to: pad(q.to), tz: u.tz }))
  })

  bot.command('tz', async (ctx) => {
    const u = await requireLinked(ctx)
    if (!u) return
    const tz = (ctx.match || '').trim()
    if (!tz || !isValidTz(tz)) return ctx.reply(tr(u.lang, 'tz_bad'))
    setUser(u.chatId, { tz })
    return ctx.reply(tr(u.lang, 'tz_set', { tz }))
  })

  bot.command('lang', async (ctx) => {
    const u = await requireLinked(ctx)
    if (!u) return
    const l = (ctx.match || '').trim().toLowerCase()
    if (l !== 'uk' && l !== 'en') return ctx.reply(tr(u.lang, 'lang_usage'))
    setUser(u.chatId, { lang: l })
    return ctx.reply(tr(l, 'lang_set'))
  })

  bot.command('birthdays', async (ctx) => {
    const u = await requireLinked(ctx)
    if (!u) return
    const a = (ctx.match || '').trim().toLowerCase()
    if (a !== 'on' && a !== 'off') return ctx.reply('/birthdays on | off')
    setUser(u.chatId, { birthdays: a === 'on' })
    return ctx.reply(tr(u.lang, a === 'on' ? 'birthdays_on' : 'birthdays_off'))
  })

  bot.command('status', async (ctx) => {
    const u = await requireLinked(ctx)
    if (!u) return
    const devs = db.select({ n: count() }).from(devices).where(eq(devices.chatId, u.chatId)).get()?.n ?? 0
    return ctx.reply(tr(u.lang, 'status', {
      lang: u.lang,
      digest: tr(u.lang, u.digest ? 'on' : 'off'),
      quiet: u.quietFrom != null && u.quietTo != null ? `${pad(u.quietFrom)}:00–${pad(u.quietTo)}:00` : tr(u.lang, 'off'),
      tz: u.tz,
      bd: tr(u.lang, u.birthdays ? 'on' : 'off'),
      devices: devs,
    }))
  })

  bot.command('export', async (ctx) => {
    const u = await requireLinked(ctx)
    if (!u) return
    const items = listForChat(db, u.chatId)
    await sendBackup(u.chatId, JSON.stringify({ version: 1, exported_at: new Date().toISOString(), subscriptions: items }, null, 2))
  })

  async function sendBackup(chatId: number, json: string) {
    const u = user(chatId)
    const n = (JSON.parse(json).subscriptions || []).length
    await bot.api.sendDocument(chatId, new InputFile(Buffer.from(json, 'utf8'), 'lampa-actors-backup.json'), {
      caption: tr(u?.lang || 'uk', 'export_caption', { n }),
    })
  }

  bot.catch((err) => {
    const e = err.error
    if (e instanceof GrammyError) console.error('[bot] telegram error:', e.description)
    else console.error('[bot] error:', e)
  })

  async function setCommands() {
    const cmds = (lang: 'uk' | 'en') => [
      { command: 'list', description: lang === 'uk' ? 'Мої актори' : 'My actors' },
      { command: 'unsubscribe', description: lang === 'uk' ? 'Відписатися від актора' : 'Unfollow an actor' },
      { command: 'digest', description: lang === 'uk' ? 'Дайджест on/off' : 'Digest on/off' },
      { command: 'quiet', description: lang === 'uk' ? 'Тихі години, напр. 23-08' : 'Quiet hours, e.g. 23-08' },
      { command: 'tz', description: lang === 'uk' ? 'Часовий пояс' : 'Time zone' },
      { command: 'birthdays', description: lang === 'uk' ? 'Дні народження on/off' : 'Birthdays on/off' },
      { command: 'lang', description: lang === 'uk' ? 'Мова uk/en' : 'Language uk/en' },
      { command: 'export', description: lang === 'uk' ? 'JSON-бекап' : 'JSON backup' },
      { command: 'status', description: lang === 'uk' ? 'Налаштування' : 'Settings' },
      { command: 'help', description: lang === 'uk' ? 'Довідка' : 'Help' },
    ]
    await bot.api.setMyCommands(cmds('uk'))
    await bot.api.setMyCommands(cmds('en'), { language_code: 'en' })

    // Профіль бота: назва, опис (екран до /start) і короткий опис (профіль, пошук)
    const profile = {
      uk: {
        name: 'Актори · Lampa',
        description:
          '🎭 Сповіщення про нові ролі ваших улюблених акторів з Lampa.\n\n' +
          '• нові фільми й серіали з постером, роллю та рейтингом\n' +
          '• анонси та день релізу\n' +
          '• дні народження акторів\n' +
          '• щоденний дайджест і тихі години\n\n' +
          'Щоб почати: Lampa → Налаштування → Актори → «Підключити Telegram» і відскануйте QR-код.',
        short: 'Нові ролі ваших акторів з Lampa: релізи, анонси, дні народження. Підключення — QR-код у Lampa.',
      },
      en: {
        name: 'Actors · Lampa',
        description:
          '🎭 Notifications about new roles of the actors you follow in Lampa.\n\n' +
          '• new movies and series with poster, role and rating\n' +
          '• announcements and release day\n' +
          '• actor birthdays\n' +
          '• daily digest and quiet hours\n\n' +
          'To start: Lampa → Settings → Actors → "Connect Telegram" and scan the QR code.',
        short: 'New roles of your actors from Lampa: releases, announcements, birthdays. Connect via QR in Lampa.',
      },
    }
    for (const lang of ['uk', 'en'] as const) {
      const p = profile[lang]
      // uk — значення за замовчуванням (без language_code), en — для англомовних клієнтів
      const other = lang === 'en' ? { language_code: 'en' as const } : {}
      await bot.api.setMyName(p.name, other).catch(() => {}) // ліміт частоти зміни назви — не критично
      await bot.api.setMyDescription(p.description, other)
      await bot.api.setMyShortDescription(p.short, other)
    }
  }

  return { bot, sendBackup, setCommands }
}

function pad(n: number) {
  return String(n).padStart(2, '0')
}

export function esc(s: string) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

async function sendLong(ctx: Context, html: string) {
  const parts: string[] = []
  let cur = ''
  for (const line of html.split('\n')) {
    if ((cur + '\n' + line).length > 3900) {
      parts.push(cur)
      cur = line
    } else cur = cur ? cur + '\n' + line : line
  }
  if (cur) parts.push(cur)
  for (const p of parts) await ctx.reply(p, { parse_mode: 'HTML', link_preview_options: { is_disabled: true } })
}
