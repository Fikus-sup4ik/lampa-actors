// Мінімальний клієнт Telegram Bot API (fetch, без залежностей)

export class Telegram {
  // У Workers fetch не можна викликати як метод іншого об'єкта (Illegal invocation) — обгортаємо
  constructor(private token: string, private fetchImpl: typeof fetch = (input, init) => fetch(input, init)) {}

  async call<T = unknown>(method: string, params: Record<string, unknown> = {}): Promise<T> {
    const res = await this.fetchImpl(`https://api.telegram.org/bot${this.token}/${method}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(params),
    })
    const json = (await res.json()) as { ok: boolean; result?: T; description?: string; error_code?: number }
    if (!json.ok) {
      const e = new Error(`Telegram ${method}: ${json.description}`) as Error & { code?: number }
      e.code = json.error_code
      throw e
    }
    return json.result as T
  }

  send(chatId: number, text: string, extra: Record<string, unknown> = {}) {
    return this.call('sendMessage', { chat_id: chatId, text, parse_mode: 'HTML', link_preview_options: { is_disabled: true }, ...extra })
  }

  async sendDocument(chatId: number, filename: string, content: string, caption: string) {
    const form = new FormData()
    form.append('chat_id', String(chatId))
    form.append('caption', caption)
    form.append('document', new Blob([content], { type: 'application/json' }), filename)
    const res = await this.fetchImpl(`https://api.telegram.org/bot${this.token}/sendDocument`, { method: 'POST', body: form })
    const json = (await res.json()) as { ok: boolean; description?: string }
    if (!json.ok) throw new Error(`Telegram sendDocument: ${json.description}`)
  }
}

export function esc(s: string): string {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}
