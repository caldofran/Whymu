// Run from the repository root with Node and the locked project dependencies.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs'
import { createRequire } from 'node:module'
import { runInNewContext } from 'node:vm'
import assert from 'node:assert/strict'
const lucide = createRequire(import.meta.url)('lucide')
const url = (name) => new URL('../' + name, import.meta.url)
const read = (name) => readFileSync(url(name), 'utf8')
function emit(name, data) {
  const file = url('generated/' + name)
  if (process.argv.includes('--check')) {
    if (readFileSync(file, 'utf8') !== data)
      throw Error('Stale ' + name + '. Run node docs/design/tools/build.mjs')
  } else writeFileSync(file, data)
}
const t = JSON.parse(read('tokens.json'))
const kebab = (name) => name.replace(/[A-Z]/g, (s) => '-' + s.toLowerCase())
const vars = []
const value = (n, v) => vars.push(`  --${kebab(n)}: ${v};`)
for (let [n, v] of Object.entries(t.color)) value('color-' + n, v)
for (let [n, [size, line, weight]] of Object.entries(t.font.styles)) {
  assert(t.font.weights.includes(weight))
  value('type-' + n, `${weight} ${size}px/${line}px '${t.font.family}', system-ui, sans-serif`)
}
for (let n of t.space) value('space-' + n, n + 'px')
for (let [n, v] of Object.entries(t.radius)) value('radius-' + n, v === 'capsule' ? '999px' : v + 'px')
for (let [n, v] of Object.entries(t.control)) value('control-' + n, n === 'pressScale' ? v : v + 'px')
for (let [n, v] of Object.entries(t.motionMs)) value('motion-' + n, v + 'ms')
for (let [n, v] of Object.entries(t.layoutRules)) value('layout-' + n, v + 'px')
const responsive = t.layout.map(
  (b) =>
    `@media (min-width: ${b.min}px) { :root { --layout-inset: ${b.inset}px; --layout-columns: ${b.columns}; --layout-min-card: ${b.minCard}px; } }`,
)
emit(
  'theme.css',
  `/* Generated from tokens.json. Run node docs/design/tools/build.mjs */
@font-face {
  font-family: Nunito;
  font-style: normal;
  font-weight: 200 1000;
  font-display: swap;
  src: url('../assets/Nunito.woff2') format('woff2');
}
:root {
  --photo: url('../assets/hubble.jpg');
${vars.join('\n')}
}
${responsive.join('\n')}
`,
)
const files = ['assets', 'boards', 'orbit'].flatMap((dir) =>
  readdirSync(url(dir))
    .filter((x) => x.endsWith('.js'))
    .map((x) => dir + '/' + x),
)
const scripts = files.map(read).join('\n')
const symbols = {}
for (const key of Object.keys(lucide).sort()) {
  const icon = lucide[key]
  if (Array.isArray(icon) && (scripts.includes("'" + key + "'") || scripts.includes('"' + key + '"'))) {
    symbols[key] = icon
      .map(
        ([tag, atts]) =>
          '<' +
          tag +
          ' ' +
          Object.entries(atts)
            .filter(([a]) => a !== 'key')
            .map(([a, b]) => a + '="' + b + '"')
            .join(' ') +
          '/>',
      )
      .join('')
  }
}
const resources = `// Generated from Lucide and Pliegue.svg. Licenses in assets/.
const photo='assets/hubble.jpg'
const bird=${JSON.stringify(read('assets/Pliegue.svg'))}
const icons=${JSON.stringify(symbols, null, 2)}
`
emit('resources.js', resources)
// Evaluate the same static registrations as the browser. No HTML scraping.
const sheets = [...read('boards.html').matchAll(/<script src="([^"]+)"/g)]
  .map((m) => m[1])
  .filter((x) => !['generated/resources.js', 'boards/viewer.js'].includes(x))
const context = { URLSearchParams, location: { search: '' }, console }
const data = runInNewContext(
  [
    resources,
    ...sheets.map(
      (name) =>
        read(name) +
        (name.startsWith('boards/') ? "\n;for (const p of pages) p.source ??= '" + name + "';\n" : '\n'),
    ),
    ';({pages,routes,catalog})',
  ].join('\n'),
  context,
)
const { pages, routes, catalog } = data
const ids = new Set(pages.map((p) => p.id))
assert.equal(ids.size, pages.length)
for (const page of pages) {
  assert(page.name && page.goal && page.behavior && page.w && page.h, page.id)
  if (page.level) page.source = 'orbit/scenes.js'
  page.href = 'boards.html#' + page.id
  assert(page.source && page.render().length > 0, page.id)
  for (const target of page.links) assert(ids.has(target), page.id + ' → ' + target)
  if (page.replacedBy) assert.equal(pages.find((x) => x.id === page.replacedBy).status, 'primary')
}
for (const flow of Object.values(routes)) for (const id of flow) assert(ids.has(id), id)
const oneLine = (x) => JSON.stringify(x)
emit('screens.json', '[\n' + pages.map((x) => '  ' + oneLine(x)).join(',\n') + '\n]\n')
const missions = catalog.flatMap((x) => x.missions),
  items = missions.flatMap((m) => m.challenges)
assert.deepEqual([catalog.length, missions.length, items.length], [18, 108, 540])
assert.equal(new Set(items.map((x) => x.id)).size, items.length)
assert(items.every((i) => i.format && !i.title.includes('undefined')))
const orbit = runInNewContext(read('orbit/lessons.js') + '\nlessons')
assert.equal(orbit.length, 30)
assert.equal(new Set(orbit.map((x) => x.id)).size, orbit.length)
for (const l of orbit) assert(l.es.q && l.en.q && l.es.answers.length === l.en.answers.length)
console.log(
  `${pages.length} boards, ${orbit.length} levels, ${Object.keys(symbols).length} icons, ${items.length} example slots.`,
)

// Guard foreground/background pairs, not decorative illustration colors.
function luminance(hex) {
  const c = hex
    .slice(1)
    .match(/../g)
    .map((channel) => {
      const n = Number.parseInt(channel, 16) / 255
      return n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4
    })
  return c[0] * 0.2126 + c[1] * 0.7152 + c[2] * 0.0722
}
function pair(a, b, min = 4.5) {
  const x = luminance(t.color[a]),
    y = luminance(t.color[b])
  const ratio = (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
  assert(ratio >= min, a + ' / ' + b + ' contrast ' + ratio)
}
for (const background of ['canvas', 'surface', 'raised']) {
  for (const ink of ['label', 'secondary', 'action', 'warning', 'destructive', 'info']) pair(ink, background)
  for (const edge of ['focus', 'controlEdge']) pair(edge, background, 3)
}
pair('onAction', 'action')
pair('action', 'selection')
pair('action', 'hint')
pair('secondary', 'disabled')
assert(t.control.minHit >= 44 && t.control.targetHit >= t.control.minHit)
