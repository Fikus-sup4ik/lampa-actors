// Мінімальна заглушка window.Lampa для тестів чистої логіки плагіна
globalThis.window = globalThis
const mem = {}
function Subscribe() {
  const h = {}
  return {
    follow(t, f) { (h[t] = h[t] || []).push(f) },
    remove(t, f) { h[t] = (h[t] || []).filter((x) => x !== f) },
    send(t, e) { (h[t] || []).forEach((f) => f(e)) },
  }
}
globalThis.Lampa = {
  Subscribe,
  Storage: {
    get(k, d) {
      if (k in mem) return JSON.parse(JSON.stringify(mem[k]))
      if (typeof d === 'string' && /^[[{]/.test(d)) return JSON.parse(d)
      return d
    },
    set(k, v) { mem[k] = JSON.parse(JSON.stringify(v)) },
    field(k) { return mem[k] },
  },
  Lang: { add() {}, translate: (k) => k },
}
globalThis.__lampaMem = mem
