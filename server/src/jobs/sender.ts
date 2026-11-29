import { GrammyError, type Api } from 'grammy'
import type { FastifyBaseLogger } from 'fastify'

// Абстракція відправки: Telegram у продакшені, лог — у dev/тестах
export interface Sender {
  photo(chatId: number, photoUrl: string, captionHtml: string): Promise<void>
  text(chatId: number, html: string): Promise<void>
}

// Помилка «користувач заблокував бота / чат не існує» — повторювати не треба
export class ChatGoneError extends Error {}

function wrap(e: unknown): never {
  if (e instanceof GrammyError && (e.error_code === 403 || (e.error_code === 400 && /chat not found/i.test(e.description)))) {
    throw new ChatGoneError(e.description)
  }
  throw e
}

export function telegramSender(api: Api): Sender {
  return {
    async photo(chatId, photoUrl, captionHtml) {
      try {
        await api.sendPhoto(chatId, photoUrl, { caption: captionHtml, parse_mode: 'HTML' })
      } catch (e) {
        // якщо Telegram не зміг завантажити постер — шлемо текстом
        if (e instanceof GrammyError && e.error_code === 400 && /photo|image|file|url/i.test(e.description)) {
          try {
            await api.sendMessage(chatId, captionHtml, { parse_mode: 'HTML' })
            return
          } catch (e2) { wrap(e2) }
        }
        wrap(e)
      }
    },
    async text(chatId, html) {
      try {
        await api.sendMessage(chatId, html, { parse_mode: 'HTML', link_preview_options: { is_disabled: true } })
      } catch (e) { wrap(e) }
    },
  }
}

export function logSender(log: FastifyBaseLogger): Sender {
  return {
    async photo(chatId, photoUrl, captionHtml) { log.info({ chatId, photoUrl }, '[dry-run] photo\n' + captionHtml) },
    async text(chatId, html) { log.info({ chatId }, '[dry-run] text\n' + html) },
  }
}
