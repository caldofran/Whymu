// Export fixed-size boards and logical measurements for a single implementation task.
import { chromium } from 'playwright'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'
const local = (name) => new URL('../' + name, import.meta.url)
const inventory = JSON.parse(readFileSync(local('generated/screens.json'), 'utf8'))
const args = process.argv.slice(2)
assert(args.length, 'Example: node docs/design/tools/render.mjs M01 S09 S20')
const wanted = args.map((id) => {
  const spec = inventory.find((s) => s.id === id)
  assert(spec, 'Unknown screen ID ' + id)
  return spec
})
const out = local('../../test-results/design/')
mkdirSync(out, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome' })
try {
  for (const spec of wanted) {
    const { id, w, h } = spec
    const p = await browser.newPage({ viewport: { width: w, height: h }, reducedMotion: 'reduce' })
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    await p.goto(local(spec.href).href)
    await p.locator('#shell .screen.' + id).waitFor()
    // Remove only the inspector chrome. Keep the board at its declared logical size.
    await p.addStyleTag({
      content: `#viewer header,#viewer footer,#notes{display:none!important}
  #viewer{grid-template-rows:100vh}#workbench{grid-row:1}#shell{width:100vw!important;height:100vh!important;border-radius:0}
  #shell .screen{transform:none!important}`,
    })
    const scope = spec.level ? p.frames().find((f) => f.parentFrame() === p.mainFrame()) : p
    if (spec.level) await scope.locator('body[data-ready=true]').waitFor()
    await scope.evaluate(async () => {
      await document.fonts.ready
      await new Promise((resolve) => requestAnimationFrame(resolve))
    })
    const boxes = await scope.evaluate((live) => {
      const container = document.querySelector(live ? 'body' : '#shell .screen')
      const visible =
        'h1,h2,h3,p,button,input,canvas,figure,[role="img"],.btn,.card,.tab,.row,.chip,.pic,.slider,.step,.callout'
      return [...container.querySelectorAll(visible)].flatMap((el) => {
        const { x, y, width, height } = el.getBoundingClientRect()
        if (!width || !height || y >= innerHeight || x >= innerWidth || y + height < 0 || x + width < 0)
          return []
        const s = getComputedStyle(el)
        const label =
          el.getAttribute('aria-label') || el.textContent.trim().replace(/\s+/g, ' ').slice(0, 120)
        return [
          {
            element: el.tagName.toLowerCase(),
            classes: el.getAttribute('class'),
            label,
            frame: [x, y, width, height].map((v) => Math.round(v * 10) / 10),
            font: [s.fontFamily, s.fontSize, s.fontWeight],
            color: s.color,
            background: s.backgroundColor,
            radius: s.borderRadius,
          },
        ]
      })
    }, Boolean(spec.level))
    assert(boxes.length, id)
    assert.deepEqual(errors, [])
    const image = fileURLToPath(new URL(id + '.png', out))
    await p.screenshot({ path: image, animations: 'disabled' })
    writeFileSync(
      new URL(id + '.json', out),
      JSON.stringify({ spec, units: 'pt', frameOrder: ['x', 'y', 'width', 'height'], boxes }, null, 2) + '\n',
    )
    await p.close()
    console.log(id, boxes.length, 'elements', image)
  }
} finally {
  await browser.close()
}
