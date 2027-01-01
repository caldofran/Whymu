import { chromium, webkit } from 'playwright'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { resolve } from 'node:path'

import { strict as assert } from 'node:assert'
const dir = fileURLToPath(new URL('../', import.meta.url))
for (let wk of [false, true]) {
  const browser = await (wk ? webkit : chromium).launch(wk ? {} : { channel: 'chrome' })
  const p = await browser.newPage({
    viewport: { width: 1180, height: 820 },
    hasTouch: true,
    deviceScaleFactor: 1,
    isMobile: true,
  })
  p.setDefaultTimeout(5200)
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  const ev = (f, x) => p.evaluate(f, x)
  const tap = async (a) =>
    p
      .locator('[data-act="' + a + '"]:visible')
      .first()
      .tap()
  const ok = async (x, msg) =>
    assert(await ev(x), msg + JSON.stringify(await ev(() => ({ l: workId, v: labState() }))))
  const wait = (n) => p.waitForTimeout(n)
  await p.addInitScript(() => {
    window.sayLog = []
    const synth = {
      getVoices: () => [],
      cancel: () => {},
      speak: (u) => {
        sayLog.push([u.lang, u.text])
        u.onstart?.()
      },
    }
    Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: synth })
    Object.defineProperty(window, 'SpeechSynthesisUtterance', {
      configurable: true,
      value: class {
        constructor(str) {
          this.text = str
        }
      },
    })
  })
  await p.goto(pathToFileURL(resolve(dir, 'saturn.html')).href)
  const send = async (a, x, y) => {
    const box = await p.locator(a).boundingBox()
    await p.mouse.move(box.x + box.width * x, box.y + box.height * y)
  }
  const drag = async (a, x, y, X, Y) => {
    await send(a, x, y)
    await p.mouse.down()
    let box = await p.locator(a).boundingBox()
    await p.mouse.move(box.x + box.width * X, box.y + box.height * Y, { steps: 10 })
    await p.mouse.up()
  }
  await tap('speakLab')
  await ok(() => sayLog.length === 1 && sayLog[0][0] === 'es-ES', 'voice')
  await tap('assist')
  await wait(850)
  await ok(() => sayLog.length === 2 && sayLog[1][1].includes('hielo'), 'voice2')
  await drag('#liveDrawing', 0.3, 0.55, 0.72, 0.44)
  await ok(() => sayLog.length === 3 && labState().time === 100 && labState().seen[1], 'drag time')
  await tap('againLab')
  await tap('lang')
  await ok(() => sayLog.length === 5 && sayLog[4][0] === 'en-GB', 'lang')
  await tap('speakLab')
  await tap('lang')
  await tap('station-22')
  await drag('#liveDrawing', 0.5, 0.3, 0.5, 0.75)
  await ok(() => labState().v === 50 && sayLog.length === 5, 'lock')
  await p.locator('#f-v').press('ArrowRight')
  await ok(() => labState().v === 60, 'keyboard')
  await drag('#f-v', 0.6, 0.5, 0.985, 0.5)
  await ok(() => labState().seen.every(Boolean), 'slider22')
  await tap('station-23')
  await drag('#liveDrawing', 0.5, 0.23, 0.5, 0.78)
  await ok(() => labState().v === 50, 'lock23')
  await tap('guess-oval')
  await drag('#liveDrawing', 0.5, 0.5, 0.5, 0.84)
  await ok(() => labState().v > 90 && tiny('speech').textContent.includes('pensabas'), 'oval')
  await tap('challenge')
  await drag('#rings', 0.5, 0.33, 0.5, 0.71)
  await ok(() => drag > 85, 'challenge')
  await tap('review')
  await drag('#f-v', 0.96, 0.5, 0.5, 0.5)
  await tap('challenge')
  await ok(() => drag > 85, 'persistence')
  await tap('check')
  await tap('next')
  await drag('#liveDrawing', 0.33, 0.5, 0.1, 0.4)
  await ok(() => labState().seen[0], 'photos first')
  await drag('#liveDrawing', 0.1, 0.4, 0.58, 0.6)
  await ok(() => labState().seen.every(Boolean), 'photos both')
  await tap('station-25')
  await drag('#liveDrawing', 0.62, 0.45, 0.93, 0.46)
  await ok(() => labState().seen[0] && labState().v === 9 && labState().scale > 45, '25 zoom')
  await drag('#liveDrawing', 0.9, 0.46, 0.39, 0.45)
  await drag('#liveDrawing', 0.62, 0.45, 0.63, 0.735)
  await ok(() => labState().seen.every(Boolean), '25 view')
  await drag('#f-scale', 0.05, 0.5, 0.66, 0.5)
  await ok(
    () => labState().scale > 20 && labState().v === 50 && tiny('speech').textContent.includes('dos cosas'),
    '25 slider',
  )
  await ev(() => Object.defineProperty(window, 'speechSynthesis', { value: undefined }))
  await tap('speakLab')
  await ok(() => tiny('speechError').textContent.length > 0 && voiceOn === false, 'fallback')
  console.log(wk, errors, 'OK')
  assert.deepEqual(errors, [])
  await browser.close()
}
