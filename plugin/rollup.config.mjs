import { babel } from '@rollup/plugin-babel'
import { readFileSync } from 'node:fs'

// Імпорт .css як рядка (вбудовується в один actors.js)
function cssString() {
  return {
    name: 'css-string',
    transform(code, id) {
      if (!id.endsWith('.css')) return null
      return { code: 'export default ' + JSON.stringify(code) + ';', map: null }
    }
  }
}

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url)))

export default {
  input: 'src/main.js',
  // dist/actors.js — основний файл; ../actors.js — копія в корені репозиторію для короткого
  // посилання на GitHub Pages: https://<логін>.github.io/lampa-actors/actors.js
  output: ['dist/actors.js', '../actors.js'].map((file) => ({
    file,
    format: 'iife',
    banner: '/* Lampa Actors plugin v' + pkg.version + ' */',
    strict: false
  })),
  plugins: [
    cssString(),
    babel({
      babelHelpers: 'bundled',
      presets: [['@babel/preset-env', { targets: { chrome: '38', safari: '9', ie: '11' }, modules: false, loose: true }]]
    })
  ]
}
