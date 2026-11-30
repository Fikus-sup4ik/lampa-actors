// Сборка темы оформления Lampa в один файл плагина.
//   node theme/build.mjs
// Результат: theme/dist/lampa-theme.js и копия lampa-theme.js в корне репозитория
// (короткая ссылка на GitHub Pages, как у actors.js).
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { createRequire } from 'node:module'

const here = (p) => new URL(p, import.meta.url)
const pkg = JSON.parse(readFileSync(here('./package.json'), 'utf8'))

const css = readFileSync(here('./src/style.css'), 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s*([{};,>])\s*/g, '$1')
    .replace(/;}/g, '}')
    .trim()

const source = readFileSync(here('./src/main.js'), 'utf8')
const marker = "'/*__LP_CSS__*/'"

if (!source.includes(marker)) {
    console.error('CSS marker not found in src/main.js')
    process.exit(1)
}

const code = '/* Lampa theme plugin v' + pkg.version + ' */\n' + source.replace(marker, () => JSON.stringify(css))

// Проверка ES5: старые браузеры телевизоров не понимают ES2015+
const require = createRequire(here('../plugin/package.json'))
let acorn
try {
    acorn = require('acorn')
} catch (e) {
    console.warn('acorn not found (npm install in plugin/), ES5 check skipped')
}
if (acorn) {
    try {
        acorn.parse(code, { ecmaVersion: 5 })
    } catch (e) {
        const line = code.split('\n')[e.loc.line - 1] || ''
        console.error('NOT ES5:', e.message, '\n', line.slice(Math.max(0, e.loc.column - 60), e.loc.column + 60))
        process.exit(1)
    }
}

mkdirSync(here('./dist/'), { recursive: true })
writeFileSync(here('./dist/lampa-theme.js'), code)
writeFileSync(here('../lampa-theme.js'), code)

console.log('OK: lampa-theme.js v' + pkg.version + ' (' + code.length + ' bytes, css ' + css.length + ' bytes, ES5' + (acorn ? '' : ' not checked') + ')')
