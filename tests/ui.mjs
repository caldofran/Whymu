import assert from 'node:assert/strict'
import { chromium, webkit, devices } from 'playwright'
import { missions, englishMissions } from '../src/content.ts'

const issMissions = missions.filter(({ topic }) => topic === 'ISS')
const englishIssMissions = englishMissions.filter(({ topic }) => topic === 'ISS')
const packs = ['classic', 'planets', 'moons', 'detective']
const questionsFor = (pack, language = 'es') => {
  const localized = language === 'es' ? missions : englishMissions
  return localized.filter(({ topic }) =>
    pack === 'classic' ? topic === undefined || topic === 'ISS' : topic === pack,
  )
}

const safari = process.env.BROWSER === 'webkit'
const browser = safari
  ? await webkit.launch()
  : await chromium.launch({
      channel: 'chrome',
      args: ['--enable-unsafe-swiftshader'],
    })
const url = process.env.ORBITA_URL ?? 'http://localhost:5173/'
const origin = new URL(url).origin
const realTime = new Date('2026-12-26T15:10:15Z')

try {
  const context = await browser.newContext({
    ...devices['iPad Pro 11'],
    timezoneId: 'UTC',
  })
  await context.route('**/*', (route) => {
    return new URL(route.request().url()).origin === origin ? route.continue() : route.abort()
  })
  const page = await context.newPage()
  page.setDefaultTimeout(7_500)
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('response', (response) => {
    if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`)
  })
  await page.clock.setFixedTime(realTime)
  await page.goto(url)
  const canvas = page.locator('canvas')
  const dialog = page.getByRole('dialog')
  const detail = page.locator('#detail')
  const clock = page.locator('#date')
  const sunLabel = page.locator('#labels').getByRole('button', { name: 'Sol', exact: true })
  const button = (name) => page.getByRole('button', { name, exact: true })
  const tap = (name) => button(name).tap()
  const close = () => dialog.getByRole('button', { name: 'Cerrar', exact: true }).tap()
  const heading = detail.getByRole('heading', { level: 2 })
  const modalTitle = dialog.locator('#modal-title')
  const assertText = async (target, expected) => {
    assert.match(await target.innerText(), expected)
  }
  const travelTo = async (when) => {
    await clock.tap()
    await dialog.getByLabel('Fecha y hora local').fill(when)
    await tap('Ir a esta fecha')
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
  await assertText(clock, /26 dic 2026\s+15:10/)
  assert.ok(await button('En vivo').isVisible())
  console.log('Date entry, leap day, playback, reverse time, and live reset passed.')

  const samples = [
    {
      event: /^Eclipse total de Sol 8 abr 2024/,
      title: 'Eclipse total de Sol',
      date: /8 abr 2024\s+18:17/,
      caption: 'La corona del Sol',
      englishTitle: 'Total solar eclipse',
      englishCaption: 'The Sun’s corona',
      englishDescription: /The Moon is between the Sun and Earth/,
    },
    {
      event: /^Eclipse total de Luna 3 mar 2026/,
      title: 'Eclipse total de Luna',
      date: /3 mar 2026\s+11:34/,
      caption: 'La Luna se vuelve roja',
      englishTitle: 'Total lunar eclipse',
      englishCaption: 'The Moon turns red',
      englishDescription: /The Moon passes through Earth’s shadow/,
    },
    {
      event: /^Gran conjunción de Júpiter y Saturno/,
      title: 'Gran conjunción de Júpiter y Saturno',
      date: /21 dic 2020\s+18:20/,
      caption: 'Dos luces muy juntas',
      englishTitle: 'Great conjunction of Jupiter and Saturn',
      englishCaption: 'Two lights close together',
      englishDescription: /Jupiter and Saturn look like they are in almost the same direction/,
    },
    {
      event: /^Tránsito de Mercurio 11 nov 2019/,
      title: 'Tránsito de Mercurio',
      date: /11 nov 2019\s+15:20/,
      caption: 'Un puntito sobre el Sol',
      englishTitle: 'Transit of Mercury',
      englishCaption: 'A dot crossing the Sun',
      englishDescription: /Mercury passes between the Sun and Earth/,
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
    const moment = await clock.locator('time').innerText()
    await tap('Cambiar a inglés')
    assert.equal(await heading.innerText(), sample.englishTitle)
    assert.equal(await clock.locator('time').innerText(), moment)
    const englishDiagram = detail.getByRole('img', { name: sample.englishTitle })
    assert.ok(await englishDiagram.isVisible())
    assert.match(await englishDiagram.locator('desc').textContent(), sample.englishDescription)
    assert.ok(await englishDiagram.getByText('From Earth', { exact: true }).isVisible())
    assert.ok(await englishDiagram.getByText(sample.englishCaption, { exact: true }).isVisible())
    await tap('Switch to Spanish')
    assert.equal(await heading.innerText(), sample.title)
    if (index < samples.length - 1) await tap('Ver otros eventos')
  }
  await tap('Ahora')
  assert.ok(await detail.isHidden())
  console.log(
    'Solar and lunar eclipses, conjunction, transit, replay, and diagrams in both languages passed.',
  )

  const stationNav = page.locator('nav').getByRole('button', { name: 'ISS', exact: true })
  await stationNav.tap()
  await assertText(heading, /^ISS$/)
  assert.ok(await canvas.isVisible())
  const track = button('Seguir la ISS')
  const model = button('Ver estación')
  assert.equal(await track.getAttribute('aria-pressed'), 'true')
  assert.equal(await model.getAttribute('aria-pressed'), 'false')
  const signal = detail.locator('#signal')
  const source = detail.locator('#source')
  const marker = detail.locator('#dot')
  const route = detail.locator('#pass')
  const liveMap = detail.getByRole('img', { name: 'Posición de la ISS sobre el mapa del mundo' })
  await assertText(signal, /Posición estimada · 15:10:15/)
  await assertText(source, /CelesTrak · 25 dic 2026 · 16:51/)
  await assertText(detail.locator('#position'), /22,89° N\s+·\s+94,54° O/)
  await assertText(detail.locator('#altitude'), /^41[0-9] km$/)
  const speed = Number((await detail.locator('#velocity').innerText()).replace(/\D/g, ''))
  assert.ok(speed > 27_500 && speed < 27_700)
  assert.ok(await liveMap.isVisible())
  assert.match(await route.getAttribute('d'), /^M[\d.]+ [\d.]+L/)
  assert.ok(await button('Volver a la hora real').isHidden())

  const initialMarker = await marker.getAttribute('transform')
  await page.clock.setFixedTime(new Date('2026-12-26T15:11:15Z'))
  await signal.getByText('Posición estimada · 15:11:15', { exact: true }).waitFor()
  assert.notEqual(await marker.getAttribute('transform'), initialMarker)
  await page.clock.setFixedTime(realTime)
  await signal.getByText('Posición estimada · 15:10:15', { exact: true }).waitFor()
  assert.equal(await marker.getAttribute('transform'), initialMarker)

  const bounds = await detail.boundingBox()
  const clip = { x: 80, y: 180, width: Math.floor(bounds.x - 90), height: 565 }
  const sceneColors = async () => {
    const screenshot = await page.screenshot({ clip, scale: 'css' })
    return page.evaluate(async (png) => {
      const image = new Image()
      image.src = `data:image/png;base64,${png}`
      await image.decode()
      const samples = document.createElement('canvas').getContext('2d')
      samples.canvas.width = image.width
      samples.canvas.height = image.height
      samples.drawImage(image, 0, 0)
      const { data } = samples.getImageData(0, 0, image.width, image.height)
      let brightYellow = 0
      let silver = 0
      for (let i = 0; i < data.length; i += 4) {
        const [red, green, blue] = [data[i], data[i + 1], data[i + 2]]
        if (red > 180 && green > 145 && green > blue * 1.4) brightYellow++
        if (red > 170 && green > 175 && blue > 180 && Math.abs(red - blue) < 35) silver++
      }
      return { brightYellow, silver }
    }, screenshot.toString('base64'))
  }
  const orbitPaint = await sceneColors()
  assert.ok(
    orbitPaint.brightYellow > 20,
    `Expected a yellow orbit and marker, got ${JSON.stringify(orbitPaint)}`,
  )
  await model.tap()
  assert.equal(await track.getAttribute('aria-pressed'), 'false')
  assert.equal(await model.getAttribute('aria-pressed'), 'true')
  const modelPaint = await sceneColors()
  assert.ok(
    modelPaint.silver > 300,
    `Expected the silver station structure, got ${JSON.stringify(modelPaint)}`,
  )
  await track.tap()
  assert.equal(await track.getAttribute('aria-pressed'), 'true')

  await travelTo('2000-11-02T09:21')
  await assertText(signal, /Órbita de ejemplo · 09:21:00/)
  await assertText(source, /Sin datos válidos/)
  assert.ok(await liveMap.isVisible())
  assert.notEqual(await marker.getAttribute('transform'), initialMarker)
  assert.ok(await button('Volver a la hora real').isVisible())
  await travelTo('1998-11-20T06:39')
  await assertText(signal, /Aún no había despegado/)
  assert.ok(await liveMap.isHidden())
  assert.ok(await model.isDisabled())
  const beforeLaunchPaint = await sceneColors()
  assert.ok(
    beforeLaunchPaint.brightYellow < orbitPaint.brightYellow / 2,
    `A pre-launch globe should have no yellow orbit or marker, got ${JSON.stringify(beforeLaunchPaint)}`,
  )
  await tap('Volver a la hora real')
  await assertText(signal, /Posición estimada · 15:10:15/)
  assert.ok(await model.isEnabled())
  assert.ok(await button('En vivo').isVisible())
  console.log(
    'The ISS orbit and model rendered, with moving real-time coordinates, historic demo, and pre-launch state.',
  )

  await tap('Historia de la ISS')
  await assertText(modalTitle, /^Historia de la ISS$/)
  const stationEvents = [
    { title: 'Despega Zarya', date: /20 nov 1998\s+06:40/ },
    { title: 'Llega la Expedición 1', date: /2 nov 2000\s+09:21/ },
    { title: 'Llega la cúpula', date: /10 feb 2010\s+05:06/ },
  ]
  for (const [index, event] of stationEvents.entries()) {
    await dialog.getByRole('button', { name: new RegExp(`^${event.title}`) }).tap()
    assert.equal(await heading.innerText(), event.title)
    await assertText(clock, event.date)
    await assertText(detail.locator('small'), /El modelo muestra la estación moderna/)
    assert.ok(await button('Reproducir').isVisible())
    await tap('Avanzar en el tiempo')
    await tap('Volver al instante')
    await assertText(clock, event.date)
    if (index < stationEvents.length - 1) await tap('Ver otros eventos')
  }
  await tap('Cambiar a inglés')
  assert.equal(await heading.innerText(), 'The Cupola arrives')
  await assertText(detail.locator('small'), /The model shows the modern station/)
  await tap('Track the ISS now')
  assert.equal(await heading.innerText(), 'ISS')
  await assertText(signal, /Estimated position · 15:10:15/)
  await assertText(detail.locator('#position'), /22\.89° N\s+·\s+94\.54° W/)
  assert.ok(await detail.getByRole('img', { name: 'ISS position on the world map' }).isVisible())
  assert.equal(await button('Track ISS').getAttribute('aria-pressed'), 'true')
  await tap('Switch to Spanish')

  await tap('Misiones de la ISS')
  await assertText(modalTitle, /^ISS · Misión 1 de 3$/)
  assert.ok(await dialog.locator('#allMissions').isVisible())
  const status = dialog.getByRole('status')
  const translateQuiz = (language) =>
    dialog
      .getByRole('button', {
        name: language === 'en' ? 'Cambiar a inglés' : 'Switch to Spanish',
        exact: true,
      })
      .tap()
  const checkHint = async (question, language = 'es') => {
    const feedback = await status.innerText()
    assert.match(feedback, language === 'es' ? /Pista/ : /Hint/)
    assert.ok(feedback.includes(question.hint), `Expected hint: ${question.hint}`)
  }
  await dialog.getByRole('button', { name: 'Luna', exact: true }).tap()
  await checkHint(issMissions[0])
  await translateQuiz('en')
  await assertText(modalTitle, /^ISS · Mission 1 of 3$/)
  await checkHint(englishIssMissions[0], 'en')
  assert.ok(await dialog.getByRole('button', { name: 'Moon', exact: true }).isDisabled())
  await dialog.getByRole('button', { name: 'ISS', exact: true }).tap()
  await assertText(dialog.getByRole('status'), /Correct!/)
  await tap('Next mission')
  await assertText(modalTitle, /^ISS · Mission 2 of 3$/)
  await dialog.getByRole('button', { name: 'Earth', exact: true }).tap()
  await translateQuiz('es')
  await assertText(modalTitle, /^ISS · Misión 2 de 3$/)
  await assertText(dialog.getByRole('status'), /Acertaste/)
  assert.equal(await dialog.locator('.stars .won').count(), 2)
  await tap('Siguiente misión')
  await dialog.getByRole('button', { name: 'Sol', exact: true }).tap()
  await tap('Ver medalla')
  await assertText(modalTitle, /^¡Misión cumplida!$/)
  await assertText(dialog.locator('p'), /Has conseguido las 3 estrellas/)
  await close()
  console.log(
    'All three ISS events and missions passed, including language switches without progress loss.',
  )

  const packButton = (pack) => dialog.locator(`[data-pack="${pack}"]`)
  const choosePack = (pack) => packButton(pack).tap()
  const assertSelector = async (language = 'es') => {
    assert.equal(await modalTitle.innerText(), language === 'es' ? 'Misiones' : 'Missions')
    assert.equal(await dialog.locator('[data-pack]').count(), packs.length)
    for (const pack of packs) assert.ok(await packButton(pack).isVisible(), pack)
  }
  const returnToSelector = async (language = 'es') => {
    await dialog.locator('#allMissions').tap()
    await assertSelector(language)
  }
  const assertPackStars = async (pack, stars, language = 'es') => {
    const total = questionsFor(pack).length
    const label = language === 'es' ? `${stars} de ${total} estrellas` : `${stars} of ${total} stars`
    assert.ok(await packButton(pack).getByText(label, { exact: true }).isVisible())
  }
  const answerButton = (id) => dialog.locator(`.answers [data-id="${id}"]`)
  const assertMission = async (questions, index, language = 'es') => {
    const position = `${index + 1} ${language === 'es' ? 'de' : 'of'} ${questions.length}`
    assert.equal(await modalTitle.innerText(), `${language === 'es' ? 'Misión' : 'Mission'} ${position}`)
    assert.equal(await dialog.locator('.question').innerText(), questions[index].question)
    assert.equal(await dialog.locator('.stars .won').count(), index)
  }
  const tryWrongAnswer = async (question) => {
    const wrong = question.options.find((id) => id !== question.answer)
    await answerButton(wrong).tap()
    await checkHint(question)
    assert.ok(await answerButton(wrong).isDisabled())
    assert.ok(await answerButton(question.answer).isEnabled())
    assert.ok(await dialog.locator('#nextMission').isHidden())
    return wrong
  }
  const completeMission = async (questions, index, language = 'es') => {
    await assertMission(questions, index, language)
    const question = questions[index]
    await answerButton(question.answer).tap()
    const feedback = await status.innerText()
    assert.match(feedback, language === 'es' ? /Acertaste/ : /Correct!/)
    assert.ok(feedback.includes(question.explanation))
    assert.equal(await dialog.locator('.stars .won').count(), index + 1)
    const finished = index + 1 === questions.length
    await tap(
      language === 'es'
        ? finished
          ? 'Ver medalla'
          : 'Siguiente misión'
        : finished
          ? 'See medal'
          : 'Next mission',
    )
  }
  const assertMedal = async (total, language = 'es') => {
    assert.equal(
      await modalTitle.innerText(),
      language === 'es' ? '¡Misión cumplida!' : 'Mission complete!',
    )
    const earned =
      language === 'es' ? `Has conseguido las ${total} estrellas` : `You earned all ${total} stars`
    assert.ok(await dialog.getByText(earned, { exact: false }).isVisible())
    assert.ok(await dialog.locator('.award').isVisible())
  }

  await tap('Misiones')
  await assertSelector()
  await translateQuiz('en')
  await assertSelector('en')
  for (const pack of packs) await assertPackStars(pack, 0, 'en')
  await translateQuiz('es')
  await choosePack('classic')
  const classic = questionsFor('classic')
  await assertMission(classic, 0)
  const classicWrong = await tryWrongAnswer(classic[0])
  await returnToSelector()
  await choosePack('classic')
  assert.ok(await answerButton(classicWrong).isDisabled())
  await checkHint(classic[0])
  await completeMission(classic, 0)
  await returnToSelector()

  await choosePack('planets')
  const planets = questionsFor('planets')
  const englishPlanets = questionsFor('planets', 'en')
  await completeMission(planets, 0)
  const planetsWrong = await tryWrongAnswer(planets[1])
  await translateQuiz('en')
  await assertMission(englishPlanets, 1, 'en')
  assert.ok(await answerButton(planetsWrong).isDisabled())
  await checkHint(englishPlanets[1], 'en')
  await completeMission(englishPlanets, 1, 'en')
  await translateQuiz('es')
  await assertMission(planets, 2)
  await returnToSelector()

  const answered = { classic: 1, planets: 2, moons: 0, detective: 0 }
  for (const pack of packs) await assertPackStars(pack, answered[pack])
  for (const pack of packs) {
    const questions = questionsFor(pack)
    await choosePack(pack)
    await assertMission(questions, answered[pack])
    if (answered[pack] === 0) await tryWrongAnswer(questions[0])
    for (let index = answered[pack]; index < questions.length; index++) {
      await completeMission(questions, index)
    }
    await assertMedal(questions.length)
    await returnToSelector()
    await assertPackStars(pack, questions.length)
  }

  await choosePack('planets')
  await translateQuiz('en')
  await assertMedal(planets.length, 'en')
  await tap('Play again')
  await assertMission(englishPlanets, 0, 'en')
  assert.ok(await answerButton(englishPlanets[0].answer).isEnabled())
  assert.equal(await status.innerText(), '')
  await returnToSelector('en')
  await assertPackStars('planets', 0, 'en')
  await translateQuiz('es')
  for (const pack of ['classic', 'moons', 'detective']) {
    await choosePack(pack)
    await assertMedal(questionsFor(pack).length)
    await returnToSelector()
  }
  await choosePack('classic')
  await tap('Volver a jugar')
  await assertMission(classic, 0)
  assert.ok(await answerButton(classicWrong).isEnabled())
  await close()
  await tap('Misiones de la ISS')
  await assertMedal(issMissions.length)
  await returnToSelector()
  await close()
  console.log(
    'All 32 missions passed across four adventures, including hints, language changes, medals, and independent progress.',
  )

  await tap('Cambiar a inglés')
  await page.reload()
  assert.equal(await page.locator('html').getAttribute('lang'), 'en')
  assert.equal(await page.title(), 'Órbita · Explore the solar system')
  await tap('Objects')
  await dialog.getByRole('button', { name: 'Earth', exact: true }).tap()
  assert.equal(await heading.innerText(), 'Earth')
  await detail.getByRole('button', { name: 'ISS', exact: true }).tap()
  assert.equal(await heading.innerText(), 'ISS')
  await tap('Switch to Spanish')
  await page.reload()
  assert.equal(await page.locator('html').getAttribute('lang'), 'es')
  assert.equal(await page.title(), 'Órbita · Explora el sistema solar')
  console.log('Language preference persisted after reloading in both languages.')

  const landscape = devices['iPad Pro 11 landscape'].viewport
  await page.setViewportSize(landscape)
  await tap('Misiones')
  await assertSelector()
  await choosePack('planets')
  await assertMission(planets, 0)
  await returnToSelector()
  await close()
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
  await page.waitForFunction((y) => {
    const label = document.querySelector('#labels button')
    return label.getBoundingClientRect().bottom > y + 23
  }, beforeZoom.y)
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
