// Перевіряє, що зібраний файл парситься як ES5 (для старих TV-браузерів)
import { parse } from 'acorn'
import { readFileSync } from 'node:fs'

const code = readFileSync(new URL('../dist/actors.js', import.meta.url), 'utf8')
try {
  parse(code, { ecmaVersion: 5 })
  console.log('OK: dist/actors.js is valid ES5 (' + code.length + ' bytes)')
} catch (e) {
  const line = code.split('\n')[e.loc.line - 1] || ''
  console.error('NOT ES5:', e.message, '\n', line.slice(Math.max(0, e.loc.column - 60), e.loc.column + 60))
  process.exit(1)
}
