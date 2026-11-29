// Простий in-memory ліміт запитів (фіксоване вікно)
export class RateLimiter {
  private hits = new Map<string, { count: number; resetAt: number }>()

  constructor(private limit: number, private windowMs: number) {}

  hit(key: string, now = Date.now()): boolean {
    const cur = this.hits.get(key)
    if (!cur || now >= cur.resetAt) {
      this.hits.set(key, { count: 1, resetAt: now + this.windowMs })
      if (this.hits.size > 10_000) this.gc(now)
      return true
    }
    cur.count++
    return cur.count <= this.limit
  }

  private gc(now: number) {
    for (const [k, v] of this.hits) if (now >= v.resetAt) this.hits.delete(k)
  }
}
