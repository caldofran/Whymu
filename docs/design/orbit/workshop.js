let surface = null,
  workId = 0,
  touch = null,
  rafId = 0,
  sceneTimer = 0,
  soundTimer = 0,
  spoke = '',
  labVoice = null,
  frameId = 0,
  travelFrame = 0
const tiny = (id) => document.getElementById(id)
const slideValue = (v) => (Math.abs(v - 50) <= 3 ? 50 : v)
const lowMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches
function lessonStage() {
  const n = chapterStep(),
    m = labState(),
    d = lessonResponse(n, m),
    u = user()
  const head = `<header class="studyHead liveHead">${button('route', journey(), 'ArrowLeft', 'plain')}<div class="steps">${[T('Explora', 'Explore'), T('Reto', 'Challenge'), T('Hallazgo', 'Finding')].map((t, i) => `<div class="step ${!i ? 'here' : ''}"><i></i>${t}</div>`).join('')}</div><div class="row tools">${locale()}${profileButton()}</div></header>`
  const path = `<div class="liveTitle"><div>${badge(levelWord() + ' ' + n + '  ·  ' + unitName(4))}<h1>${topics()[n - 21]}</h1></div><div class="quickPath" aria-label="${unitName(4)}">${range(
    5,
  )
    .map((j) =>
      button(
        'station-' + (21 + j),
        String(21 + j),
        '',
        'pin ' + (j + 21 === n ? 'isNow' : '') + (u.done[lessons[j + 20].id] ? ' passed' : ''),
        `title="${topics()[j]}" aria-label="${levelWord()} ${j + 21}. ${topics()[j]}" ${j + 21 === n ? 'aria-current="step"' : ''}`,
      ),
    )
    .join('')}</div></div>`
  return (
    head +
    `<div class="liveWrapper">${path}<div class="playarea">
 <div class="bench"><div class="world" id="world">
 <canvas id="liveDrawing" width="1520" height="860" role="img"></canvas>
 <div class="canvasBar"><span id="viewName">${d.lead}</span>${button('restartModel', T('Reiniciar', 'Reset'), 'RotateCcw', 'rewind')}</div>
 <div class="credit">${n === 24 ? credit : T('Modelo ilustrado · Sin escala', 'Illustration · Not to scale')}</div>
 </div><div class="labControls" id="labControls"></div></div>
 <section class="mentor">
 <div class="host">${picture('bird')}<div class="hostName">Pliegue</div><div class="voiceGroup">${button('speakLab', T('Oír', 'Listen'), 'Volume2', 'talk')}${button('againLab', '', 'Repeat2', 'repeat', `aria-label="${T('Repetir explicación', 'Repeat explanation')}" title="${T('Repetir explicación', 'Repeat explanation')}"`)}</div></div>
 <div id="speech"><h2>${d.heading}</h2><p>${d.line}</p></div>
 <div class="cue"><div id="prompt"></div><div id="forecast" hidden></div></div>
 <div class="labBottom">
 <div class="checks" id="checks"></div>
 <div id="forward"></div></div>
 <div id="speechError" role="status"></div>
 </section></div></div>`
  )
}
function rangeEntry(k, title, tag, left, right, labels = []) {
  return `<div class="field" data-field="${k}">${title ? `<span class="ctlName">${title}</span>` : ''}<div class="rail">${button('dec-' + k, '', left, 'square', `aria-label="${tag} · ${T('disminuir', 'decrease')}"`)}<input type="range" min="0" max="100" step="1" id="f-${k}" aria-label="${tag}">${button('inc-' + k, '', right, 'square', `aria-label="${tag} · ${T('aumentar', 'increase')}"`)}</div></div>${labels.length ? `<div class="presets">${labels.map(([t, v]) => button('to-' + k + '-' + v, t, '', 'landmark')).join('')}</div>` : ''}`
}
function controlsFor(n, m) {
  if (n === 21) {
    if (m.v === 100)
      return (
        rangeEntry('time', '', T('Avanza el tiempo', 'Move through time'), 'ChevronLeft', 'ChevronRight', [
          [T('Antes', 'Earlier'), 0],
          [T('Después', 'Later'), 100],
        ]) + button('zoomOut', T('Ver el planeta', 'See planet'), 'ZoomOut', 'plain smallButton')
      )
    return rangeEntry('v', '', T('Ampliación', 'Magnification'), 'Minus', 'Plus', [
      [T('Planeta', 'Planet'), 0],
      [T('Anillo', 'Ring'), 52],
      [T('Fragmentos', 'Fragments'), 100],
    ])
  }
  if (n === 25)
    return (
      rangeEntry('scale', T('Tamaño B', 'Size B'), T('Tamaño de B', 'Size of B'), 'Minus', 'Plus') +
      rangeEntry('v', T('Vista B', 'View B'), T('Ángulo de B', 'Angle of B'), 'ChevronUp', 'ChevronDown')
    )
  if (n === 24)
    return rangeEntry(
      'v',
      '',
      T('Posición de las lupas', 'Magnifier position'),
      'ChevronLeft',
      'ChevronRight',
      [
        [T('Izquierda', 'Left'), 0],
        [T('Centro', 'Centre'), 50],
        [T('Derecha', 'Right'), 100],
      ],
    )
  return rangeEntry(
    'v',
    '',
    n === 22 ? T('Giro de la moneda', 'Coin rotation') : T('Ángulo de la vista', 'View angle'),
    'ChevronUp',
    'ChevronDown',
    n === 22
      ? [
          [T('Estrella', 'Star'), 0],
          [T('Canto', 'Edge'), 50],
          [T('Luna', 'Moon'), 100],
        ]
      : [
          [T('Desde arriba', 'Above'), 0],
          [T('De lado', 'Edge on'), 50],
          [T('Desde abajo', 'Below'), 100],
        ],
  )
}
function quietLab() {
  clearTimeout(soundTimer)
  spoke = ''
  if (labVoice) {
    labVoice = null
    window.speechSynthesis?.cancel()
  }
  document.querySelector('.host')?.classList.remove('speaking')
}
function voiceButtons() {
  const tog = root.querySelector('[data-act="speakLab"]'),
    r = root.querySelector('[data-act="againLab"]')
  if (!tog) return
  tog.setAttribute('aria-pressed', String(voiceOn))
  tog.setAttribute(
    'aria-label',
    voiceOn ? T('Silenciar a Pliegue', 'Mute Pliegue') : T('Oír a Pliegue', 'Listen to Pliegue'),
  )
  tog.innerHTML =
    icon(voiceOn ? 'VolumeX' : 'Volume2', 21) + (voiceOn ? T('Silenciar', 'Mute') : T('Oír', 'Listen'))
  r.hidden = !voiceOn
}
function speakWhenReady(force = false) {
  if (!surface || !surface.isConnected || !voiceOn || dialog.open) return
  const d = lessonResponse(chapterStep(), labState()),
    text = d.line + ' ' + d.tip
  if (!force && spoke === text) return
  quietLab()
  spoke = text
  const fail = () => {
    if (!surface?.isConnected) return
    document.querySelector('.host')?.classList.remove('speaking')
    voiceOn = false
    voiceButtons()
    tiny('speechError').textContent = T(
      'La voz no está disponible. Puedes leerme aquí.',
      'Voice unavailable. You can read along here.',
    )
  }
  if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
    fail()
    return
  }
  try {
    const u = (labVoice = new SpeechSynthesisUtterance(text))
    u.rate = 0.94
    u.pitch = 1.05
    u.lang = T('es-ES', 'en-GB')
    const voices = speechSynthesis
      .getVoices()
      .filter((v) => v.lang.replace('_', '-').toLowerCase() === u.lang.toLowerCase())
    let chosen = voices.find((v) => /M[oó]nica|M[eé]lissa|Enhanced|Premium|Serena/i.test(v.name)) || voices[0]
    if (chosen) u.voice = chosen
    u.onstart = () => {
      if (labVoice === u) document.querySelector('.host')?.classList.add('speaking')
    }
    u.onend = () => {
      if (labVoice === u) {
        labVoice = null
        document.querySelector('.host')?.classList.remove('speaking')
      }
    }
    u.onerror = (e) => {
      if (labVoice === u && !['interrupted', 'canceled'].includes(e.error)) fail()
    }
    speechSynthesis.speak(u)
  } catch (e) {
    fail()
  }
}
function cancelTravel() {
  cancelAnimationFrame(travelFrame)
  travelFrame = 0
}
function leaveLab() {
  quietLab()
  clearTimeout(sceneTimer)
  cancelTravel()
  cancelAnimationFrame(frameId)
  surface = null
  touch = null
}
function initScene() {
  surface = tiny('liveDrawing')
  if (!surface) return
  const n = (workId = chapterStep()),
    m = labState()
  hstPhoto.onload = () => {
    if (workId === 24 && surface && surface.isConnected) paintOnly()
  }
  if (n === 24 && !hstPhoto.src) hstPhoto.src = photo
  surface.addEventListener('pointerdown', beginTouch)
  surface.addEventListener('pointermove', motion)
  surface.addEventListener('pointerup', endTouch)
  surface.addEventListener('pointercancel', (e) => {
    touch = null
    surface?.classList.remove('moving')
    finishUpdate()
  })
  surface.addEventListener('lostpointercapture', () => {
    if (touch) {
      touch = null
      finishUpdate()
    }
  })
  tiny('labControls').addEventListener('keydown', (e) => {
    if (e.target.type !== 'range' || !['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight'].includes(e.key))
      return
    e.preventDefault()
    labEvent((['ArrowDown', 'ArrowLeft'].includes(e.key) ? 'dec-' : 'inc-') + e.target.id.slice(2))
    if (!e.target.isConnected) tiny('f-time')?.focus({ preventScroll: true })
  })
  tiny('labControls').addEventListener('input', (e) => {
    if (e.target.type !== 'range') return
    cancelTravel()
    let k = e.target.id.slice(2),
      value = Number(e.target.value)
    if (k === 'v' && n === 21 && value === 100) {
      clearTimeout(sceneTimer)
      m.v = 99.99
      refreshLive()
      return
    }
    m[k] = value
    refreshLive()
    clearTimeout(sceneTimer)
    sceneTimer = setTimeout(() => finishUpdate(), 330)
  })
  tiny('labControls').addEventListener('change', (e) => {
    if (e.target.type !== 'range') return
    clearTimeout(sceneTimer)
    const k = e.target.id.slice(2)
    if (k === 'v' && n === 21 && m.v >= 97) m.v = 100
    finishUpdate()
    if (!e.target.isConnected) tiny('f-time')?.focus({ preventScroll: true })
  })
  voiceButtons()
  refreshLive()
  if (voiceOn) speakWhenReady()
}
function paintOnly() {
  if (surface?.isConnected) drawWorld(surface, labState(), workId)
}
function refreshLive() {
  if (!surface?.isConnected) return
  const n = workId,
    m = labState(),
    d = lessonResponse(n, m)
  const wr = tiny('labControls'),
    type = n === 21 && m.v === 100 ? 'time' : String(n)
  if (wr.dataset.layout !== type) {
    wr.dataset.layout = type
    wr.innerHTML = controlsFor(n, m)
  }
  for (let i of wr.querySelectorAll('input')) {
    const k = i.id.slice(2),
      v = m[k]
    i.value = Math.round(v)
    i.style.setProperty('--pos', v + '%')
    i.setAttribute('aria-valuetext', Math.round(v) + '% · ' + d.lead)
  }
  wr.querySelectorAll('.landmark').forEach((el) => {
    let [, k, v] = el.dataset.act.split('-')
    el.classList.toggle('on', Math.abs(m[k] - Number(v)) <= 3)
  })
  if (tiny('viewName').textContent !== d.lead) tiny('viewName').textContent = d.lead
  const speech = tiny('speech')
  if (speech.dataset.note !== d.line) {
    speech.dataset.note = d.line
    speech.innerHTML = `<h2>${d.heading}</h2><p>${d.line}</p>`
    if (voiceOn && labVoice && spoke !== d.line + ' ' + d.tip) quietLab()
  }
  if (tiny('prompt').textContent !== d.tip)
    tiny('prompt').innerHTML = icon('Hand', 22) + `<span>${d.tip}</span>`
  const forecast = tiny('forecast')
  const asking = n === 23 && Math.abs(m.v - 50) <= 3
  forecast.hidden = !asking
  if (asking && forecast.dataset.answer !== String(m.guess)) {
    forecast.dataset.answer = String(m.guess)
    const keep = document.activeElement?.dataset.act
    forecast.innerHTML = ['oval', 'line']
      .map((shape, j) =>
        button(
          'guess-' + shape,
          '<svg aria-hidden="true" width="36" height="22" viewBox="0 0 36 22"><ellipse cx="18" cy="11" rx="16" ry="' +
            (j ? 0.65 : 7) +
            '" fill="none" stroke="#ffd28c" stroke-width="2.4"/></svg>' +
            [T('Óvalo', 'Oval'), T('Línea', 'Line')][j],
          '',
          m.guess === shape ? 'chosen' : '',
          'aria-pressed="' + (m.guess === shape) + '"',
        ),
      )
      .join('')
    if (keep?.startsWith('guess-'))
      forecast.querySelector('[data-act="' + keep + '"]')?.focus({ preventScroll: true })
  }
  const indicators = tiny('checks'),
    mark = m.seen.join()
  if (indicators.dataset.mark !== mark) {
    indicators.dataset.mark = mark
    indicators.innerHTML = goals()
      [n - 21].map(
        (s, j) =>
          `<span class="${m.seen[j] ? 'met' : ''}">${icon(m.seen[j] ? 'CircleCheck' : 'CircleDashed', 19)}${s}</span>`,
      )
      .join('')
  }
  const ready = m.seen.every(Boolean),
    next = tiny('forward'),
    name = ready ? T('Ir al reto', 'Try the challenge') : d.move
  if (next.dataset.key !== name) {
    const focused = next.contains(document.activeElement)
    next.dataset.key = name
    next.innerHTML = ready
      ? primary('challenge', name)
      : button('assist', name + icon('ArrowRight'), '', 'guideAction')
    if (focused) next.querySelector('button').focus({ preventScroll: true })
  }
  surface.setAttribute('aria-label', d.lead + '. ' + d.line)
  paintOnly()
}
function finishUpdate(voice = true) {
  if (!surface?.isConnected) return
  clearTimeout(sceneTimer)
  const n = workId,
    m = labState()
  if (n === 22 || n === 23 || n === 25) m.v = slideValue(m.v)
  if (n === 21 && m.v >= 97) m.v = 100
  if (n === 25) {
    if (Math.abs(m.v - 9) < 4) m.v = 9
    if (m.scale < 5) m.scale = 0
  }
  recordObservation(n, m)
  refreshLive()
  persist()
  const d = lessonResponse(n, m)
  announce(d.lead + '. ' + d.line + ' ' + d.tip)
  if (voice && voiceOn) speakWhenReady()
}
function glide(k, value) {
  cancelTravel()
  clearTimeout(sceneTimer)
  let m = labState(),
    start = performance.now(),
    k0 = m[k],
    duration = k === 'time' ? 1500 : k === 'v' && workId === 21 ? 720 : 470
  if (lowMotion() || k0 === value) {
    m[k] = value
    finishUpdate()
    return
  }
  function change(t) {
    if (!surface?.isConnected) return
    let f = bound((t - start) / duration, 0, 1)
    m[k] = blend(k0, value, 0.5 - Math.cos(PI * f) / 2)
    if (f < 1) {
      refreshLive()
      travelFrame = requestAnimationFrame(change)
    } else {
      m[k] = value
      travelFrame = 0
      finishUpdate()
    }
  }
  travelFrame = requestAnimationFrame(change)
}
function beginTouch(e) {
  if (!surface || touch || e.button !== 0 || !e.isPrimary) return
  const r = surface.getBoundingClientRect(),
    m = labState(),
    n = workId
  cancelTravel()
  clearTimeout(sceneTimer)
  let k = n === 21 && m.v === 100 ? 'time' : n === 25 && (e.clientY - r.top) / r.height > 0.66 ? 'scale' : 'v'
  touch = { x: e.clientX, y: e.clientY, r, start: m[k], ptr: e.pointerId, k, n, hasMoved: false }
  surface.setPointerCapture(e.pointerId)
  surface.classList.add('moving')
  if (n === 24) motion(e)
}
function motion(e) {
  if (!touch || e.pointerId !== touch.ptr) return
  const { x, y, r, n } = touch
  let { k, start } = touch
  const dx = e.clientX - x,
    dy = e.clientY - y
  if (n === 25 && !touch.hasMoved && Math.hypot(dx, dy) > 3) {
    touch.k = Math.abs(dx) > Math.abs(dy) ? 'scale' : 'v'
    touch.start = labState()[touch.k]
    k = touch.k
    start = touch.start
  }
  if (Math.hypot(dx, dy) > 3) touch.hasMoved = true
  if (n !== 24 && !touch.hasMoved) return
  const m = labState()
  let diff = (dy / (r.height * 0.68)) * 100
  if (n === 21 || k === 'scale') diff = (dx / (r.width * (k === 'time' ? 0.36 : 0.54))) * 100
  if (n === 24) {
    const width =
      getComputedStyle(surface).objectFit === 'contain' ? Math.min(r.width, (r.height * W) / H) : r.width
    const relative = ((e.clientX - r.left - (r.width - width) * 0.5) / width) * W
    diff = ((relative - 16) / 0.79 - 76) / 4.48 - start
  }
  m[k] = bound(start + diff, 0, 100)
  if (n === 22 || n === 23) {
    // Pause the very first direct drag when it crosses the narrow edge-on view.
    if (!m.seen[0] && Math.abs(start - 50) > 3 && (m[k] - 50) * (start - 50) <= 0) touch.hold = true
    if (touch.hold) m[k] = 50
    else m[k] = slideValue(m[k])
  }
  if (n === 21 && k === 'v' && m.v > 95) m.v = 100
  cancelAnimationFrame(frameId)
  frameId = requestAnimationFrame(() => refreshLive())
  clearTimeout(sceneTimer)
  sceneTimer = setTimeout(() => {
    if (touch) finishUpdate()
  }, 420)
}
function endTouch(e) {
  if (!touch || e.pointerId !== touch.ptr) return
  const t = touch
  touch = null
  surface.classList.remove('moving')
  clearTimeout(sceneTimer)
  cancelAnimationFrame(frameId)
  const m = labState()
  if (!t.hasMoved) {
    if (t.n === 21) {
      glide(t.k, t.k === 'time' && m.time > 70 ? 0 : 100)
      return
    }
    if (t.n === 22 || t.n === 23) {
      let x = (t.x - t.r.left) / t.r.width,
        y = (t.y - t.r.top) / t.r.height
      glide('v', x > 0.83 ? (y < 0.34 ? 0 : y > 0.66 ? 100 : 50) : m.v < 47 ? 50 : m.v < 53 ? 100 : 0)
      return
    }
    if (t.n === 25) {
      glide(t.k, t.k === 'scale' ? (m.scale === 0 ? 100 : 0) : m.v === 9 ? 50 : 9)
      return
    }
  }
  finishUpdate()
}
function labEvent(a) {
  if (!surface?.isConnected) return false
  const [type, k, v] = a.split('-'),
    n = workId,
    m = labState()
  if (type === 'guess') {
    m.guess = k
    finishUpdate()
    return true
  }
  if (type === 'station') {
    if (+k !== n) {
      finishUpdate(false)
      jumpToLab(+k - 1)
    }
    return true
  }
  if (type === 'speakLab') {
    voiceOn = !voiceOn
    tiny('speechError').textContent = ''
    voiceButtons()
    if (voiceOn) speakWhenReady(true)
    else quietLab()
    return true
  }
  if (type === 'againLab') {
    speakWhenReady(true)
    return true
  }
  if (type === 'restartModel') {
    cancelTravel()
    Object.assign(m, initialExperiment(n))
    finishUpdate()
    return true
  }
  if (type === 'zoomOut') {
    glide('v', 0)
    return true
  }
  if (type === 'assist') {
    const d = lessonResponse(n, m)
    if (d.kind === 'magnify') {
      m.v = 9
      glide('scale', 100)
    } else glide(d.kind, d.goal)
    return true
  }
  if (type === 'to') {
    glide(k, +v)
    return true
  }
  if (type === 'inc' || type === 'dec') {
    cancelTravel()
    let delta = type === 'inc' ? 10 : -10
    m[k] = bound(Math.round(m[k] / 10) * 10 + delta, 0, 100)
    finishUpdate()
    return true
  }
  if (type === 'route' || type === 'person' || type === 'lang' || type === 'challenge') finishUpdate(false)
  if (type === 'person') {
    quietLab()
    voiceOn = false
    voiceButtons()
  }
  return false
}
function wireChallenge() {
  const model = tiny('rings')
  let origin
  model.style.cssText = 'touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none'
  model.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return
    model.setPointerCapture(e.pointerId)
    origin = { x: e.clientX, y: e.clientY, v: drag, r: model.getBoundingClientRect() }
  }
  model.onpointermove = (e) => {
    if (!origin || !model.hasPointerCapture(e.pointerId)) return
    const { x, y, v, r } = origin,
      dx = e.clientX - x,
      dy = e.clientY - y
    updateAngle(
      Math.round(v + 100 * (Math.abs(dy) > Math.abs(dx) ? dy / (r.height * 0.76) : dx / (r.width * 0.8))),
    )
  }
  model.onlostpointercapture = () => {
    origin = null
  }
}
function jumpToLab(n) {
  view = 'route'
  draw(false)
  jump(4)
  openLesson(n, user().done[lessons[n].id] && !user().resume[lessons[n].id] ? 0 : -1)
}
function questionStage() {
  const t = phase === 2 ? T('Reto', 'Challenge') : T('Hallazgo', 'Finding')
  const items = [T('Explora', 'Explore'), T('Reto', 'Challenge'), T('Hallazgo', 'Finding')]
  return `<header class="studyHead liveHead">${button('route', journey(), 'ArrowLeft', 'plain')}<div class="steps">${items.map((s, i) => `<div class="step ${s === t ? 'here' : i < phase - 1 ? 'past' : ''}"><i></i>${s}</div>`).join('')}</div>${controls()}</header>`
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    quietLab()
    if (surface?.isConnected) persist()
  }
})

function hypothesis() {
  if (rec().id !== 'edge') return ''
  if (returnTo === 'notes') return user().notes[rec().id]?.guess || ''
  return labState().guess || ''
}
function predictionSummary() {
  const guess = hypothesis()
  if (!guess) return ''
  const figure = (line) =>
    `<svg width="48" height="24" viewBox="0 0 48 24" aria-hidden="true"><ellipse cx="24" cy="12" rx="22" ry="${line ? 0.6 : 9}" fill="none" stroke="#ffd28c" stroke-width="2.5"/></svg>`
  const line = guess === 'line'
  return `<div class="myTest">
 <div><small>${T('Mi predicción', 'My prediction')}</small><strong>${figure(line)} ${line ? T('Línea', 'Line') : T('Óvalo', 'Oval')}</strong></div>
 ${icon('ArrowRight', 23)}
 <div><small>${T('Vi desde abajo', 'I saw from below')}</small><strong>${figure(false)} ${T('Óvalo', 'Oval')}</strong></div></div>`
}
function rememberText() {
  const guess = hypothesis()
  if (!guess) return item().why
  const choice = guess === 'line' ? T('una línea', 'a line') : T('un óvalo', 'an oval')
  return T('Pensabas que verías ' + choice + '. ', 'You thought you would see ' + choice + '. ') + item().why
}
function rememberViews() {
  return `<figure class="figure memory"><figcaption>${T('La moneda y los anillos', 'The coin and the rings')}</figcaption><div>${item()
    .answers.map(
      (name, i) =>
        `<div><canvas width="580" height="720" data-spot="${i}" aria-hidden="true"></canvas>${name}</div>`,
    )
    .join('')}</div></figure>`
}
function paintMemory() {
  for (let canvas of document.querySelectorAll('canvas[data-spot]')) {
    let v = Number(canvas.dataset.spot) * 50,
      c = canvas.getContext('2d')
    c.scale(2, 2)
    saturnCanvas(c, 145, 98, 0.526, tilt(v))
    coinCanvas(c, 145, 262, 70, v)
  }
}
