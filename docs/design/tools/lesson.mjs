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
    reducedMotion: 'reduce',
  })
  p.setDefaultTimeout(4000)
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  const ev = (f, x) => p.evaluate(f, x)

  const tap = async (a) =>
    p
      .locator('[data-act="' + a + '"]:visible')
      .first()
      .tap()
  const ok = async (x) => assert(await ev(x))

  await p.goto(pathToFileURL(resolve(dir, 'saturn.html')).href)
  await p.evaluate(() => document.fonts.ready)

  await tap('assist')

  await tap('inc-time')
  await tap('to-time-100')
  await ok(() => labState().seen.every(Boolean))
  await tap('challenge')
  await tap('pick-0')
  await tap('check')
  await tap('review')
  await ok(() => labState().time === 100 && picked[0] === 0)
  await tap('challenge')
  await tap('pick-2')
  await tap('check')
  await tap('save')
  await tap('next')

  await tap('assist')
  await ok(() => labState().v === 50 && labState().seen[0])
  await tap('lang')
  await ok(() => labState().v === 50 && lang === 'en')
  await tap('person')
  await tap('setuser-1')
  await ok(() => stats() === 0)
  await tap('person')
  await tap('setuser-0')
  await tap('resume')
  await ok(() => labState().v === 50 && labState().seen[0])
  await tap('lang')
  await tap('to-v-100')

  await tap('challenge')
  await tap('pick-0')
  await tap('check')
  await tap('next')
  await ok(() => chapterStep() === 23)

  await tap('to-v-50')

  await tap('guess-line')
  await tap('to-v-100')
  await ok(() => tiny('speech').textContent.includes('Esperabas'))

  await p.reload()
  await p.waitForSelector('#world')
  await ok(() => chapterStep() === 23 && labState().guess === 'line' && labState().v === 100)
  await tap('challenge')
  await tap('check')
  await ok(() => miss)
  await tap('review')
  await tap('challenge')
  await tap('at-2')
  await tap('check')
  await tap('save')

  await tap('next')
  await ok(() => chapterStep() === 24)
  await tap('to-v-0')
  await p.waitForTimeout(140)
  await tap('to-v-100')
  await tap('challenge')
  await tap('pick-1')
  await tap('check')
  await tap('next')
  await tap('assist')

  await tap('inc-v')
  await ok(() => lessonResponse(25, labState()).heading.includes('dos cosas'))
  await tap('assist')
  await tap('assist')

  await tap('challenge')
  await tap('pick-1')
  await tap('check')
  await ok(() => stats() === 5 && phase === 3)
  await tap('summary')
  await tap('close')
  await tap('route')
  await tap('notes')
  await tap('note-22')
  await ok(() => phase === 3 && pos === 22 && hypothesis() === 'line' && !!document.querySelector('.myTest'))
  await p.setViewportSize({ width: 820, height: 1180 })
  await ok(() => hypothesis() === 'line' && document.querySelectorAll('.memory canvas').length === 3)
  await p.setViewportSize({ width: 1180, height: 820 })
  await tap('again')
  await tap('assist')
  for (let [width, height] of [
    [820, 1180],
    [390, 844],
    [1024, 768],
    [1180, 820],
    [768, 1024],
    [1366, 1024],
  ]) {
    await p.setViewportSize({ width, height })

    const audit = await ev(() => {
      let bad = [],
        max = 0
      for (let language of ['en', 'es']) {
        lang = language
        for (let n = 21; n <= 25; n++) {
          openLesson(n - 1)
          for (let v of [0, 50, 100]) {
            Object.assign(labState(), { v, time: v === 100 ? 100 : 0 })
            finishUpdate()
            let long = [
              ...root.querySelectorAll('button,#speech,#prompt,.mentor,.rail,.checks,.liveTitle'),
            ].filter((e) => e.clientWidth > 0 && e.scrollWidth - e.clientWidth > 4)
            if (document.body.scrollWidth > innerWidth + 2 || long.length)
              bad.push([language, n, v, long.map((x) => x.textContent.slice(0, 12))])
            max = Math.max(max, document.body.scrollHeight - innerHeight)
          }
        }
      }
      return { bad: bad.slice(0, 3), max }
    })
    console.log(wk ? 'WebKit' : 'Chrome', width, audit)
    assert.deepEqual(audit.bad, [])
  }
  console.log('errors', errors.slice(0, 5))
  assert.deepEqual(errors, [])
  await browser.close()
}
