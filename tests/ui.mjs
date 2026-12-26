import assert from 'node:assert/strict'
import { chromium, webkit, devices } from 'playwright'

const safari = process.env.BROWSER === 'webkit'
const browser = safari
  ? await webkit.launch()
  : await chromium.launch({
      channel: 'chrome',
      args: ['--enable-unsafe-swiftshader'],
    })
const url = process.env.ORBITA_URL ?? 'http://localhost:5173/'

try {
  const context = await browser.newContext({
    ...devices['iPad Pro 11'],
    timezoneId: 'UTC',
  })
  const page = await context.newPage()
  page.setDefaultTimeout(7_500)
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('response', (response) => {
    if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`)
  })
  await page.clock.setFixedTime(new Date('2026-03-01T10:27:00Z'))
  await page.goto(url)
  const canvas = page.locator('canvas')
  const dialog = page.getByRole('dialog')
  const detail = page.locator('#detail')
  const clock = page.locator('#date')
  const sunLabel = page.locator('#labels').getByRole('button', { name: 'Sol', exact: true })
  const button = (name) => page.getByRole('button', { name, exact: true })
  const tap = (name) => button(name).tap()
  const close = () => dialog.getByRole('button', { name: 'Cerrar', exact: true }).tap()
  const assertText = async (target, expected) => {
    assert.match(await target.innerText(), expected)
  }
  const position = async (target) => {
    const box = await target.boundingBox()
    assert.ok(box)
    return { x: box.x + box.width / 2, y: box.y + box.height / 2 }
  }

  await sunLabel.waitFor()
  const size = await canvas.boundingBox()
  const center = { x: size.width / 2, y: size.height / 2 }
  await page.touchscreen.tap(center.x, center.y)
  await assertText(detail.getByRole('heading', { level: 2 }), /^Sol$/)
  await tap('Sistema solar')

  // CDP is Chromium-only. WebKit still exercises touch taps throughout.
  if (!safari) {
    const session = await context.newCDPSession(page)
    const sendTouch = (type, touchPoints) => session.send('Input.dispatchTouchEvent', { type, touchPoints })
    const testGesture = async ({ start, finish, label, minimumMovement }) => {
      const base = await position(label)
      await sendTouch('touchStart', start)
      await sendTouch('touchMove', finish)
      await sendTouch('touchEnd', [])
      await page.waitForFunction(
        ({ name, base, minimumMovement }) => {
          const target = Array.from(document.querySelectorAll('#labels button')).find(
            (element) => element.textContent === name && !element.hidden,
          )
          if (!target) return false
          const bounds = target.getBoundingClientRect()
          const x = bounds.x + bounds.width / 2
          const y = bounds.y + bounds.height / 2
          return Math.hypot(base.x - x, base.y - y) > minimumMovement
        },
        { name: await label.innerText(), base, minimumMovement },
      )
      assert.ok(await detail.isHidden(), 'Dragging and pinching should leave the overview open.')
    }
    await testGesture({
      start: [{ x: 220, y: 440 }],
      finish: [{ x: 340, y: 460 }],
      label: page.locator('#labels').getByRole('button', { name: 'Júpiter', exact: true }),
      minimumMovement: 15,
    })
    await tap('Restablecer vista')
    await testGesture({
      start: [
        { x: center.x - 55, y: center.y },
        { x: center.x + 55, y: center.y },
      ],
      finish: [
        { x: center.x - 90, y: center.y },
        { x: center.x + 90, y: center.y },
      ],
      label: sunLabel,
      minimumMovement: 12,
    })
    await tap('Restablecer vista')
  }
  await tap('Astros')
  await dialog.getByRole('button', { name: 'Júpiter', exact: true }).tap()
  await assertText(detail.getByRole('heading', { level: 2 }), /^Júpiter$/)
  await detail.getByRole('button', { name: 'Europa', exact: true }).tap()
  await assertText(detail.getByRole('heading', { level: 2 }), /^Europa$/)
  await tap('Siguiente astro')
  await assertText(detail.getByRole('heading', { level: 2 }), /^Ganímedes$/)
  await tap('Cerrar detalles')
  console.log(
    'iPad portrait navigation passed.',
    safari ? 'WebKit touch taps' : 'Chrome taps, drag and pinch',
  )

  await tap('Vista')
  const names = dialog.getByRole('switch', { name: 'Nombres', exact: true })
  await names.tap()
  assert.equal(await names.getAttribute('aria-checked'), 'false')
  await sunLabel.waitFor({ state: 'hidden' })
  const distances = dialog.getByRole('switch', { name: 'Distancias proporcionales', exact: true })
  await distances.tap()
  assert.equal(await distances.getAttribute('aria-checked'), 'true')
  const belt = dialog.getByRole('switch', { name: 'Cinturón de asteroides', exact: true })
  await belt.tap()
  assert.equal(await belt.getAttribute('aria-checked'), 'false')
  await tap('Vista inicial')
  await sunLabel.waitFor()

  await clock.tap()
  const dateInput = dialog.getByLabel('Fecha y hora local')
  await dateInput.fill('2024-02-28T15:40')
  await tap('+1 día')
  assert.equal(await dateInput.inputValue(), '2024-02-29T15:40')
  await tap('Ir a esta fecha')
  await assertText(clock, /29 feb 2024\s+15:40/)
  assert.ok(await button('Reproducir').isVisible())
  await tap('Avanzar en el tiempo')
  await assertText(page.locator('#speed'), /^1 día\/s$/)
  await page.waitForFunction(() => !document.querySelector('#date').innerText.includes('15:40'))
  await tap('Retroceder en el tiempo')
  await assertText(page.locator('#speed'), /^−1 día\/s$/)
  await tap('Pausar')
  assert.ok(await button('Reproducir').isVisible())
  await tap('Ahora')
  await assertText(clock, /1 mar 2026\s+10:27/)
  assert.ok(await button('En vivo').isVisible())
  console.log('Date entry, leap day, playback, reverse time, and live reset passed.')

  const samples = [
    {
      event: /^Eclipse total de Sol 8 abr 2024/,
      title: 'Eclipse total de Sol',
      date: /8 abr 2024\s+18:17/,
      caption: 'La corona del Sol',
    },
    {
      event: /^Eclipse total de Luna 3 mar 2026/,
      title: 'Eclipse total de Luna',
      date: /3 mar 2026\s+11:34/,
      caption: 'La Luna se vuelve roja',
    },
    {
      event: /^Gran conjunción de Júpiter y Saturno/,
      title: 'Gran conjunción de Júpiter y Saturno',
      date: /21 dic 2020\s+18:20/,
      caption: 'Dos luces muy juntas',
    },
    {
      event: /^Tránsito de Mercurio 11 nov 2019/,
      title: 'Tránsito de Mercurio',
      date: /11 nov 2019\s+15:20/,
      caption: 'Un puntito sobre el Sol',
    },
  ]
  await tap('Eventos')
  for (const [index, sample] of samples.entries()) {
    await dialog.getByRole('button', { name: sample.event }).tap()
    assert.equal(await detail.getByRole('heading', { level: 2 }).innerText(), sample.title)
    await assertText(clock, sample.date)
    assert.ok(await detail.getByRole('img', { name: sample.title }).isVisible())
    assert.ok(await detail.getByText(sample.caption, { exact: true }).isVisible())
    assert.ok(await button('Reproducir').isVisible())
    await tap('Avanzar en el tiempo')
    await tap('Volver al instante')
    await assertText(clock, sample.date)
    if (index < samples.length - 1) await tap('Ver otros eventos')
  }
  await tap('Ahora')
  assert.ok(await detail.isHidden())
  console.log('Solar and lunar eclipses, conjunction, transit, and replay passed.')

  await tap('Misiones')
  const answers = [
    'Mercurio',
    'Venus',
    'Marte',
    'Júpiter',
    'Saturno',
    'Urano',
    'Neptuno',
    'Plutón',
    'Ío',
    'Europa',
    'Ganímedes',
  ]
  await dialog.getByRole('button', { name: 'Tierra', exact: true }).tap()
  await assertText(dialog.getByRole('status'), /Prueba con otro astro/)
  assert.ok(await dialog.getByRole('button', { name: 'Tierra', exact: true }).isDisabled())
  for (const [index, answer] of answers.entries()) {
    await assertText(
      dialog.locator('#modal-title'),
      new RegExp(`^Misión ${index + 1} de ${answers.length}$`),
    )
    await dialog.getByRole('button', { name: answer, exact: true }).tap()
    await assertText(dialog.getByRole('status'), /Acertaste/)
    assert.equal(await dialog.locator('.stars .won').count(), index + 1)
    await tap(index === answers.length - 1 ? 'Ver medalla' : 'Siguiente misión')
  }
  await assertText(dialog.locator('#modal-title'), /¡Misión cumplida!/)
  await tap('Volver a jugar')
  await assertText(dialog.locator('#modal-title'), /^Misión 1 de 11$/)
  await close()
  console.log('All 11 missions, retry, medal, and restart passed.')

  const landscape = devices['iPad Pro 11 landscape'].viewport
  await page.setViewportSize(landscape)
  await tap('Astros')
  await dialog.getByRole('button', { name: 'Saturno', exact: true }).tap()
  await assertText(detail.getByRole('heading', { level: 2 }), /^Saturno$/)
  await tap('Explorar')
  await tap('Cómo explorar')
  assert.ok(await dialog.getByRole('heading', { name: 'Muévete por el espacio' }).isVisible())
  await close()
  await page.mouse.click(landscape.width / 2, landscape.height / 2)
  await assertText(detail.getByRole('heading', { level: 2 }), /^Sol$/)
  await page.keyboard.press('Escape')
  await sunLabel.waitFor()
  const beforeZoom = await position(sunLabel)
  await page.keyboard.press('+')
  await page.waitForFunction(
    (y) => {
      const label = document.querySelector('#labels button')
      return label.getBoundingClientRect().bottom > y + 23
    },
    beforeZoom.y,
  )
  await page.keyboard.press('0')
  await page.mouse.click(100, landscape.height - 155)
  await page.keyboard.press('Space')
  assert.ok(await button('Reproducir').isVisible())
  await page.keyboard.press('Space')
  assert.ok(await button('Pausar').isVisible())
  console.log('Mouse selection, Escape, keyboard zoom, reset and pause passed.')
  assert.deepEqual(errors, [], 'Browser errors and failed resources')
  console.log('iPad landscape navigation and browser error checks passed.')
} finally {
  await browser.close()
}
