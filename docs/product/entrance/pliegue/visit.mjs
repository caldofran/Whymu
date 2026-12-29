// Run from the repository root with Vite serving the study.
import assert from 'node:assert/strict'
import { chromium, devices } from 'playwright'

const browser = await chromium.launch({channel:'chrome', args:['--enable-unsafe-swiftshader']})
try {
  const page = await browser.newPage({...devices['iPad Pro 11'],deviceScaleFactor:1})
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('response', r => { if (r.status() >= 400) errors.push(r.url()) })
  page.setDefaultTimeout(8000)
  const tap = selector => page.tap(selector)
  const visible = selector => page.locator(selector).waitFor({state:'visible'})
  const control = () => page.inputValue('#control')
  const visit = async (id,back) => {
    await tap('#'+id+' canvas')
    await visible('main')
    assert.ok((await page.innerText('#back')).includes(back))
    assert.equal(await page.locator('figure').getAttribute('class'),id==='orbit'?'space':'')
    const initial = Number(await control())
    await tap('#more')
    assert.equal(Number(await control()),initial+10)
    await tap('#less')
    assert.equal(Number(await control()),initial)
    await tap('#back')
    await visible('#lobby')
    assert.equal(await page.locator(':focus').getAttribute('id'),id)
  }
  await page.goto(process.env.VISIT_URL ?? 'http://localhost:5173/docs/product/entrance/pliegue/')
  await visible('#pliegue')
  for (const [width,height] of [[1180,820],[820,1180]]) {
    await page.setViewportSize({width,height})
    for (const motion of ['no-preference','reduce']) {
      await page.emulateMedia({reducedMotion:motion})
      for (const back of ['Museo','Museum']) {
        for (const guide of [true,false]) {
          assert.equal(await page.isVisible('#pliegue'),guide)
          for (const id of ['orbit','arm']) {
            const box = await page.locator('#'+id).boundingBox()
            assert.ok(box.y >= 0 && box.y+box.height <= height && box.x+box.width <= width)
            await visit(id,back)
          }
          await tap('#guide')
        }
        await tap('#lang')
      }
    }
  }
  await tap('#pliegue')
  await visible('#studio')
  for (const id of ['look','wave','hop']) await tap('#'+id)
  await page.keyboard.press('Escape')
  await page.focus('#orbit')
  await page.keyboard.press('Enter')
  await visible('#back')
  await tap('#more')
  await tap('#toy')
  assert.equal(await control(),'40')
  await tap('#profile')
  await tap('[data-player=Leo]')
  assert.equal(await control(),'30')
  await tap('#lang')
  await tap('#profile')
  await tap('[data-player=Vega]')
  assert.equal(await control(),'40')
  await page.keyboard.press('Escape')
  await visible('#lobby')
  assert.equal(await page.locator(':focus').getAttribute('id'),'orbit')

  // Reduced motion opens on a still sheet. Manual folding remains available.
  const fold = page.locator('#fold')
  await tap('#pliegue')
  await visible('#studio')
  assert.equal(await fold.inputValue(),'100')
  await tap('#birdPose')
  assert.equal(await fold.inputValue(),'0')
  await fold.fill('65')
  await fold.press('ArrowRight')
  assert.equal(await fold.inputValue(),'66')
  await tap('#paper')
  assert.equal(await fold.inputValue(),'100')
  await page.keyboard.press('Escape')
  await page.emulateMedia({reducedMotion:'no-preference'})
  await tap('#pliegue')
  const waitForPose = value => page.waitForFunction(
    n => document.querySelector('#fold').valueAsNumber === n, value, {timeout:12000})
  await waitForPose(100)
  await waitForPose(0)
  await tap('#paper')
  await page.waitForTimeout(300)
  await fold.fill('72')
  await page.waitForTimeout(500)
  assert.equal(await fold.inputValue(),'72')
  await tap('#pagePose')
  assert.equal(await fold.inputValue(),'100')
  await page.keyboard.press('Escape')

  const adjust = value => page.locator('#control').fill(String(value))
  const observation = () => page.textContent('#observation')
  await tap('#orbit')
  await adjust(64)
  assert.equal(await observation(),'')
  await adjust(65)
  await visible('#perch canvas')
  assert.match(await observation(),/shadow/)
  await tap('#replay')
  await tap('#hint')
  await adjust(30)
  await adjust(85)
  await visible('#tip') // A second crossing must not interrupt the visitor again.
  await tap('#profile')
  await tap('[data-player=Leo]')
  assert.equal(await observation(),'')
  await tap('#profile')
  await tap('[data-player=Vega]')
  await tap('#guide')
  assert.equal(await page.isVisible('#replay'),false)
  assert.match(await observation(),/shadow/)
  await tap('#reset')
  assert.equal(await observation(),'')
  await adjust(70)
  assert.match(await observation(),/shadow/)
  await tap('#guide')
  await tap('#replay')
  await tap('#back')
  await tap('#arm')
  await adjust(50)
  assert.match(await observation(),/elbow/)
  await tap('#toy')
  assert.equal(await observation(),'')
  await adjust(70)
  assert.match(await observation(),/pin/)
  await tap('#lang')
  assert.match(await observation(),/remache/)
  await tap('#replay')
  await tap('#lab')
  assert.match(await observation(),/codo/)
  await tap('#back')

  // Repeat M1 with keyboard input only, starting at the returned focus.
  await page.emulateMedia({reducedMotion:'reduce'})
  const press = key => page.keyboard.press(key)
  async function tabTo(id, reverse=false) {
    for (let i=0; i<16; i++) {
      if (await page.locator('#'+id+':focus-visible').count()) return
      await press(reverse ? 'Shift+Tab' : 'Tab')
    }
    assert.fail('Could not reach '+id+' with visible keyboard focus')
  }
  await press('Shift+Tab')
  await tabTo('guide',true)
  await press('Enter')
  assert.equal(await page.isVisible('#pliegue'),false)
  for (const back of ['Museo','Museum']) {
    for (const id of ['orbit','arm']) {
      await tabTo(id)
      await press('Enter')
      await visible('#back:focus-visible')
      assert.ok((await page.innerText('#back')).includes(back))
      await tabTo('control')
      const before = Number(await control())
      await press('ArrowLeft')
      assert.equal(Number(await control()),before-1)
      if (id === 'orbit') {
        await tabTo('back',true)
        await press('Enter')
      } else await press('Escape')
      await visible('#'+id+':focus-visible')
    }
    await tabTo('lang',true)
    await press('Enter')
  }
  assert.deepEqual(errors,[])
  console.log('32 touch trips, 4 keyboard trips, paper cycle, scrubbing, discoveries, replay, profiles and languages passed.')
} finally {
  await browser.close()
}
