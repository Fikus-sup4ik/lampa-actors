// Обробка оновлень Telegram (webhook): прив'язка ТВ, меню з кнопками, список, відписка
import { Telegram, esc } from './telegram'
import { consumeLinkCode, listForChat, setBlocked, unsubscribeChat } from './db'

export interface BotEnv {
  DB: D1Database
  BOT_USERNAME: string
  APP_URL: string
}

const LINK_CODE_RE = /^[A-Za-z0-9]{12}$/

export function appUrl(env: BotEnv, origin: string) {
  return `${env.APP_URL}?api=${encodeURIComponent(origin)}`
}

function mainKeyboard(env: BotEnv, origin: string) {
  return {
    inline_keyboard: [
      [{ text: '🎭 Мої актори', web_app: { url: appUrl(env, origin) } }],
      [{ text: '📋 Список і відписка', callback_data: 'list' }, { text: '❓ Як підписатися', callback_data: 'help' }],
    ],
  }
}

const TEXT = {
  hello:
    '👋 <b>Привіт!</b> Я надсилаю сповіщення про нові ролі ваших улюблених акторів з Lampa.\n\n' +
    '🎬 нові фільми й серіали з постером і рейтингом\n📢 анонси та 🍿 день релізу\n🎂 дні народження акторів\n\n' +
    '<b>Як підключити:</b> у Lampa відкрийте «Мої актори» → «Підключити Telegram» і відскануйте QR-код.',
  linked:
    '✅ <b>Lampa підключено!</b>\n\nПідписуйтеся на акторів у Lampa — я підтверджуватиму кожну підписку й повідомлятиму про нові ролі. ' +
    'Ваші актори завжди під кнопкою «🎭 Мої актори».',
  help:
    '<b>Як підписатися на актора</b>\n\n1. У Lampa: «Мої актори» → вкладка «Топ» або «Пошук».\n' +
    '2. Знайдіть актора й утримуйте OK → «Підписатися» (або кнопка на сторінці актора).\n' +
    '3. Я одразу напишу «🔔 Підписка: …», а далі — про нові ролі, анонси й релізи.\n\n' +
    'Перевірка нових робіт — кілька разів на добу, навіть коли телевізор вимкнений.',
  notFound: '❌ Код не знайдено. Згенеруйте новий у Lampa: «Мої актори» → «Підключити Telegram».',
  expired: '⌛ Код прострочено. Згенеруйте новий у Lampa.',
  used: '❌ Цей код уже використано іншим акаунтом.',
  empty: 'У вас поки немає підписок. Підпишіться на акторів у Lampa (кнопка «❓ Як підписатися»).',
}

async function sendList(tg: Telegram, env: BotEnv, chatId: number, origin: string, editMessageId?: number) {
  const list = await listForChat(env.DB, chatId)
  const text = list.length
    ? `🎭 <b>Ваші актори (${list.length})</b>\n\n` + list.map((s, i) => `${i + 1}. ${s.favorite ? '⭐ ' : ''}<a href="https://www.themoviedb.org/person/${s.id}">${esc(s.name)}</a>${s.rating ? ` — ${s.rating}/10` : ''}`).join('\n') +
      '\n\nНатисніть на актора нижче, щоб відписатися.'
    : TEXT.empty
  const rows: unknown[][] = []
  list.slice(0, 60).forEach((s, i) => {
    if (i % 2 === 0) rows.push([])
    rows[rows.length - 1].push({ text: '🔕 ' + s.name.slice(0, 28), callback_data: `unsub:${s.id}` })
  })
  rows.push([{ text: '🎭 Мої актори', web_app: { url: appUrl(env, origin) } }])
  const markup = { inline_keyboard: rows }
  if (editMessageId) {
    await tg.call('editMessageText', { chat_id: chatId, message_id: editMessageId, text, parse_mode: 'HTML', reply_markup: markup, link_preview_options: { is_disabled: true } }).catch(() => {})
  } else {
    await tg.send(chatId, text, { reply_markup: markup })
  }
}

interface Update {
  message?: { chat: { id: number; type: string }; text?: string; from?: { language_code?: string } }
  callback_query?: { id: string; data?: string; message?: { chat: { id: number }; message_id: number } }
  my_chat_member?: { chat: { id: number }; new_chat_member?: { status: string } }
}

export async function handleUpdate(update: Update, tg: Telegram, env: BotEnv, origin: string) {
  // користувач заблокував/розблокував бота
  if (update.my_chat_member) {
    const st = update.my_chat_member.new_chat_member?.status
    if (st === 'kicked') await setBlocked(env.DB, update.my_chat_member.chat.id, true)
    if (st === 'member') await setBlocked(env.DB, update.my_chat_member.chat.id, false)
    return
  }

  if (update.callback_query) {
    const q = update.callback_query
    const chatId = q.message?.chat.id
    if (!chatId) return tg.call('answerCallbackQuery', { callback_query_id: q.id })
    if (q.data === 'list') {
      await tg.call('answerCallbackQuery', { callback_query_id: q.id })
      return sendList(tg, env, chatId, origin)
    }
    if (q.data === 'help') {
      await tg.call('answerCallbackQuery', { callback_query_id: q.id })
      return tg.send(chatId, TEXT.help, { reply_markup: mainKeyboard(env, origin) })
    }
    const m = (q.data || '').match(/^unsub:(\d+)$/)
    if (m) {
      const id = Number(m[1])
      const name = (await listForChat(env.DB, chatId)).find((s) => s.id === id)?.name || String(id)
      await unsubscribeChat(env.DB, chatId, id)
      await tg.call('answerCallbackQuery', { callback_query_id: q.id, text: `🔕 Відписано: ${name}`.slice(0, 190) })
      return sendList(tg, env, chatId, origin, q.message?.message_id)
    }
    return tg.call('answerCallbackQuery', { callback_query_id: q.id })
  }

  const msg = update.message
  if (!msg || msg.chat.type !== 'private' || !msg.text) return
  const chatId = msg.chat.id
  const text = msg.text.trim()
  const [cmdRaw, arg = ''] = text.split(/\s+/, 2)
  const cmd = cmdRaw.toLowerCase().replace(/@.*$/, '')
  const lang = msg.from?.language_code === 'en' ? 'en' : 'uk'

  // прив'язка: /start <код>, /link <код> або просто код (деякі клієнти не передають параметр /start)
  const code = cmd === '/start' || cmd === '/link' ? arg : (text.startsWith('/') ? '' : text)
  if (code && LINK_CODE_RE.test(code)) {
    const res = await consumeLinkCode(env.DB, code, chatId, lang)
    if (!res.ok) return tg.send(chatId, res.reason === 'expired' ? TEXT.expired : res.reason === 'used' ? TEXT.used : TEXT.notFound)
    return tg.send(chatId, TEXT.linked, { reply_markup: mainKeyboard(env, origin) })
  }

  if (cmd === '/list') return sendList(tg, env, chatId, origin)
  if (cmd === '/help') return tg.send(chatId, TEXT.help, { reply_markup: mainKeyboard(env, origin) })
  // /start і будь-яке інше повідомлення — головне меню
  return tg.send(chatId, TEXT.hello, { reply_markup: mainKeyboard(env, origin) })
}

// Підтвердження змін підписок з ТВ
export function subsMessage(added: { id: number; name: string }[], removed: { id: number; name: string }[]): string[] {
  const link = (p: { id: number; name: string }) => `<a href="https://www.themoviedb.org/person/${p.id}">${esc(p.name || '#' + p.id)}</a>`
  const out: string[] = []
  if (added.length === 1) out.push(`🔔 Підписка: <b>${esc(added[0].name)}</b>\nПовідомлятиму про нові ролі, анонси й релізи.`)
  else if (added.length > 1) out.push(`🔔 Підписки з Lampa (${added.length}):\n` + added.slice(0, 20).map((p) => '• ' + link(p)).join('\n') + (added.length > 20 ? `\n…і ще ${added.length - 20}` : ''))
  if (removed.length === 1) out.push(`🔕 Відписка: <b>${esc(removed[0].name)}</b>`)
  else if (removed.length > 1) out.push(`🔕 Відписки (${removed.length}):\n` + removed.slice(0, 20).map((p) => '• ' + link(p)).join('\n'))
  return out
}
