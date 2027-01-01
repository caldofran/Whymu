import { chromium, webkit } from 'playwright'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
const file = (name) => new URL('../' + name, import.meta.url)
const list = JSON.parse(readFileSync(file('generated/screens.json'), 'utf8'))
const exportViews = process.argv.includes('--export')
for (const engine of [chromium, webkit]) {
  const browser = await engine.launch(engine === chromium ? { channel: 'chrome' } : {})
  try {
    const p = await browser.newPage({ viewport: { width: 1360, height: 945 }, reducedMotion: 'reduce' })
    const issues = []
    p.setDefaultTimeout(4500)
    p.on('pageerror', (e) => issues.push(e.message))
    p.on('console', (e) => {
      if (e.type() === 'error') issues.push(e.text())
    })
    const checkWidth = async (w) => {
      await p.setViewportSize({ width: w, height: 930 })
      const dx = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)
      assert(dx <= 1, p.url() + ' width ' + w + ' overflow ' + dx)
    }
    await p.goto(file('index.html').href)
    await p.evaluate(() => document.fonts.ready)
    assert(await p.evaluate(() => [...document.images].every((img) => img.complete && img.naturalWidth > 0)))
    for (const w of [1360, 820, 390, 320]) await checkWidth(w)
    await checkWidth(1360)
    await p.click('[data-answer=line]')
    await p.check('#simulate')
    await p.click('#save')
    await p.waitForSelector('#saveMessage.error')
    await p.click('#save')
    await p.waitForSelector('#saveMessage:not(.error)')
    await p.click('#hint')
    assert(await p.isVisible('#hintContent'))
    await p.goto(file('catalogue.html').href)
    assert.equal(await p.locator('details').count(), 108)
    await p.fill('#term', 'orbita')
    assert.equal(await p.locator('.catGrid article').count(), 1)
    await p.goto(file('boards.html').href)
    await p.click('#measure')
    await p.click('#shell h1')
    assert((await p.textContent('#measureInfo')).includes('pt'))
    await p.click('#measure')
    await p.keyboard.press('i')
    await p.fill('#query', 'predicción')
    await p.click('#entries a[href="#S09"]')
    await p.waitForSelector('#shell .S09')
    await p.click('#measure')
    await p.frameLocator('iframe').locator('#speech h2').click()
    await p.waitForFunction(() => document.querySelector('#measureInfo').textContent.includes('pt'))
    await p.click('#measure')
    await p.click('#detail')
    for (const entry of list) {
      const { id, w, h } = entry
      await p.evaluate((id) => (location.hash = id), id)
      const target = p.locator('#shell .screen.' + id)
      await target.waitFor()
      if (entry.level) await p.frameLocator('iframe').locator('body[data-ready=true]').waitFor()
      assert.deepEqual(await target.evaluate((el) => [el.offsetWidth, el.offsetHeight]), [w, h])
      if (
        exportViews &&
        engine === chromium &&
        ['M01', 'M03', 'S09', 'S15', 'B01', 'I02', 'S20'].includes(id)
      ) {
        await p.setViewportSize({ width: w + 44, height: h + 169 })
        await p.waitForFunction(
          () =>
            Math.abs(
              document.querySelector('#shell').getBoundingClientRect().width -
                document.querySelector('#shell .screen').offsetWidth,
            ) < 1,
        )
        await p.waitForTimeout(140)
        await target.screenshot({ path: fileURLToPath(file('previews/' + id + '.jpg')), quality: 88 })
      }
    }
    assert.equal(await p.evaluate(() => localStorage.getItem('whymu.design.orbit.1')), null)
    console.log(engine.name(), list.length, 'boards and component states', [...new Set(issues)].slice(0, 10))
    assert.deepEqual([...new Set(issues)], [])
  } finally {
    await browser.close()
  }
}
