import '@fontsource-variable/nunito'
import './style.css'
import {
  createIcons,
  Compass,
  CalendarDays,
  Rocket,
  CircleHelp,
  Maximize,
  Minimize,
  Plus,
  Minus,
  Scan,
  ArrowLeft,
  ArrowRight,
  Orbit,
  ChevronUp,
  ChevronDown,
  Rewind,
  Pause,
  FastForward,
  Play,
  Layers,
  X,
  Sparkles,
  Check,
  Star,
  Clock3,
  Sun,
  Eclipse,
  Medal,
} from 'lucide'
import { startScene, settings } from './scene'
import { planets, moons, parent, events, type Id } from './astro'
import { info, missions } from './content'
import { eventView } from './eventView'

const $ = (id: string) => document.getElementById(id)!
const icons = {
  Compass,
  CalendarDays,
  Rocket,
  CircleHelp,
  Maximize,
  Minimize,
  Plus,
  Minus,
  Scan,
  ArrowLeft,
  ArrowRight,
  Orbit,
  ChevronUp,
  ChevronDown,
  Rewind,
  Pause,
  FastForward,
  Play,
  Layers,
  X,
  Sparkles,
  Check,
  Star,
  Clock3,
  Sun,
  Eclipse,
  Medal,
}
const icon = (key: string) => '<i data-lucide="' + key + '"></i>'
const refresh = () => createIcons({ icons })
const modal = document.querySelector('dialog')!
const detail = $('detail')
const scene = startScene(showBody, home)
let eventIndex: number | null = null
let live = true,
  playing = true,
  time = Date.now(),
  rate = 1
const minTime = new Date(1900, 0, 1).getTime(),
  maxTime = new Date(2101, 0, 1).getTime() - 1
const speeds = new Map([
  [1, '1×'],
  [60, '1 min/s'],
  [3600, '1 h/s'],
  [86400, '1 día/s'],
  [604800, '7 días/s'],
  [2592000, '30 días/s'],
  [31557600, '1 año/s'],
])
const fmt = new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'short', year: 'numeric' })
const hour = new Intl.DateTimeFormat('es-ES', { hour: '2-digit', minute: '2-digit' })
const format = (ms: number) => fmt.format(ms).replaceAll(' de ', ' ')
const dateText = $('date').querySelector('span')!
let prevMinute = -1
function updateTime() {
  const minute = Math.floor(time / 60000)
  if (minute === prevMinute) return
  prevMinute = minute
  dateText.innerHTML = format(time) + ' <time>' + hour.format(time) + '</time>'
}
function controls() {
  $('now').classList.toggle('live', live)
  $('now').innerHTML = live ? '<b></b>En vivo' : 'Ahora'
  $('now').title = 'Volver a la hora real'
  $('play').innerHTML = icon(playing ? 'pause' : 'play')
  $('play').setAttribute('aria-label', playing ? 'Pausar' : 'Reproducir')
  $('speed').querySelector('span')!.textContent = (rate < 0 ? '−' : '') + speeds.get(Math.abs(rate))
  updateTime()
  refresh()
}
function transport(speed: number, run = true) {
  live = false
  rate = speed
  playing = run
  controls()
}
function travel(ms: number) {
  time = Math.max(minTime, Math.min(maxTime, ms))
  transport(1, false)
}
$('now').onclick = () => {
  if (eventIndex !== null) home()
  time = Date.now()
  live = playing = true
  rate = 1
  controls()
}
$('play').onclick = () => transport(rate, !playing)
function accelerate(dir: number) {
  const values = Array.from(speeds.keys())
  const i = values.indexOf(Math.abs(rate))
  transport(
    dir *
      values[
        Math.abs(rate) < 86400
          ? 3
          : Math.sign(rate) !== dir || !playing
            ? i
            : Math.min(i + 1, values.length - 1)
      ],
  )
}
$('rewind').onclick = () => accelerate(-1)
$('forward').onclick = () => accelerate(1)
function openModal(title: string, html: string, nav = '', small = false) {
  modal.classList.toggle('small', small)
  modal.innerHTML =
    '<div class="title"><h2 id="modal-title">' +
    title +
    '</h2><button class="close" aria-label="Cerrar">' +
    icon('x') +
    '</button></div>' +
    html
  modal.querySelector('button')!.onclick = () => modal.close()
  document
    .querySelectorAll('nav button')
    .forEach((b) => b.classList.toggle('active', b.id === (nav || 'explore')))
  if (!modal.open) modal.showModal()
  modal.scrollTop = 0
  refresh()
}
modal.onclose = () =>
  document.querySelectorAll('nav button').forEach((b) => b.classList.toggle('active', b.id === 'explore'))
modal.onclick = (e) => {
  const r = modal.getBoundingClientRect()
  if (
    e.target === modal &&
    (e.clientX < r.x || e.clientX > r.right || e.clientY < r.y || e.clientY > r.bottom)
  )
    modal.close()
}
$('speed').onclick = () => {
  openModal(
    'Velocidad del tiempo',
    '<p>Elige cuánto avanza el reloj en un segundo.</p><div class="rows">' +
      Array.from(
        speeds,
        ([speed, name]) =>
          '<button data-rate="' +
          speed +
          '">' +
          (speed === 1 ? 'Tiempo normal' : name.split('/')[0]) +
          (speed === Math.abs(rate) ? icon('check') : '') +
          '</button>',
      ).join('') +
      '</div>',
    '',
    true,
  )
  modal.querySelectorAll<HTMLButtonElement>('[data-rate]').forEach(
    (b) =>
      (b.onclick = () => {
        transport(Math.sign(rate) * Number(b.dataset.rate))
        modal.close()
      }),
  )
}
function localValue(ms: number) {
  return new Date(ms - new Date(ms).getTimezoneOffset() * 60000).toISOString().slice(0, 16)
}
$('date').onclick = () => {
  openModal(
    'Viaja en el tiempo',
    `<form><label>Fecha y hora local<input aria-label="Fecha y hora local" type="datetime-local" value="${localValue(time)}" min="1900-01-01T00:00" max="2100-12-31T23:59" required></label>
  <div class="steps">${[-365, -1, 1, 365].map((n) => '<button type="button" data-days="' + n + '">' + (n < 0 ? '−' : '+') + '1 ' + (Math.abs(n) > 1 ? 'año' : 'día') + '</button>').join('')}</div>
  <p>Puedes explorar desde 1900 hasta 2100.</p><button class="primary">Ir a esta fecha ${icon('arrow-right')}</button></form>`,
    '',
    true,
  )
  const input = modal.querySelector('input')!
  modal.querySelectorAll<HTMLButtonElement>('[data-days]').forEach(
    (b) =>
      (b.onclick = () => {
        const d = new Date(input.value || localValue(time)),
          n = Number(b.dataset.days)
        if (Math.abs(n) === 1) d.setDate(d.getDate() + n)
        else d.setFullYear(d.getFullYear() + Math.sign(n))
        input.value = localValue(Math.min(maxTime, Math.max(minTime, d.getTime())))
      }),
  )
  modal.querySelector('form')!.onsubmit = (e) => {
    e.preventDefault()
    if (eventIndex !== null) home()
    travel(new Date(input.value).getTime())
    modal.close()
  }
}
function home() {
  modal.close()
  overview()
}
function overview() {
  eventIndex = null
  detail.hidden = true
  $('back').hidden = true
  document.body.classList.remove('inspecting')
  scene.focus(null)
}
function inspect(content: string) {
  modal.close()
  document.body.classList.add('inspecting')
  detail.hidden = false
  $('back').hidden = false
  detail.innerHTML =
    '<button class="close" aria-label="Cerrar detalles">' + icon('x') + '</button>' + content
  detail.querySelector('button')!.onclick = home
  detail.scrollTop = 0
  refresh()
}
function chip(id: Id | 'Belt') {
  const img = id === 'Earth' ? 'earth_daymap' : id === 'Venus' ? 'venus_atmosphere' : id.toLowerCase()
  return (
    '<button data-id="' +
    id +
    '"><b class="mini ' +
    id +
    '" style="--map:url(/maps/' +
    img +
    '.jpg);--color:' +
    info[id].color +
    '"></b>' +
    info[id].name +
    '</button>'
  )
}
function links(root: HTMLElement) {
  root
    .querySelectorAll<HTMLButtonElement>('[data-id]')
    .forEach((b) => (b.onclick = () => showBody(b.dataset.id as Id | 'Belt')))
}
function showBody(id: Id | 'Belt') {
  eventIndex = null
  const d = info[id]
  const related =
    id === 'Belt'
      ? (['Mars', 'Jupiter'] as Id[])
      : moons.includes(id)
        ? [parent[id]!]
        : moons.filter((m) => parent[m] === id)
  scene.focus(id === 'Belt' ? null : id)
  if (id === 'Belt') settings.rocks = true
  inspect(`<strong style="color:${d.color}">${d.type}</strong><h2>${d.name}</h2><p>${d.intro}</p>
  <div class="fact"><strong>${icon('sparkles')} ¿Sabías que…?</strong>${d.fact}</div>
  <div class="stats"><div>Diámetro<b>${d.diameter}</b></div><div>Una vuelta<b>${d.period}</b></div></div>
  ${related.length ? '<h3>' + (id === 'Belt' ? 'Sus vecinos' : moons.includes(id) ? 'Gira alrededor de' : 'Lunas para explorar') + '</h3><div class="grid">' + related.map(chip).join('') + '</div>' : ''}
  <button class="primary" id="next">Siguiente astro ${icon('arrow-right')}</button>`)
  links(detail)
  $('next').onclick = () => {
    const all: (Id | 'Belt')[] = ['Sun', ...planets, ...moons, 'Belt']
    showBody(all[(all.indexOf(id) + 1) % all.length])
  }
}
$('catalog').onclick = () => {
  const group = (title: string, ids: (Id | 'Belt')[]) =>
    '<h3>' + title + '</h3><div class="grid">' + ids.map(chip).join('') + '</div>'
  openModal(
    'Explora los astros',
    group('Nuestra estrella y los ocho planetas', ['Sun', ...planets.slice(0, 8)]) +
      group('Satélites naturales', moons) +
      group('Otros destinos', ['Pluto', 'Belt']),
  )
  links(modal)
}
function showEvent(i: number) {
  const event = events[i]
  home()
  eventIndex = i
  travel(event.time)
  scene.align(event)
  inspect(`<strong>${format(event.time)} · ${hour.format(event.time)}</strong><h2>${event.name}</h2><p>${event.description}</p>
  ${eventView(event)}<small>Esquema sin escala del momento indicado.</small>
  <button id="repeat" class="primary">${icon('clock-3')} Volver al instante</button>
  <button id="other" class="wide">Ver otros eventos ${icon('calendar-days')}</button>`)
  $('repeat').onclick = () => showEvent(i)
  $('other').onclick = () => openEvents()
}
function openEvents() {
  openModal(
    'Eventos astronómicos',
    '<p>Elige un momento para ver qué pasó o qué pasará.</p><div class="rows events">' +
      events
        .map(
          (event, i) =>
            `<button data-index="${i}">${icon(event.kind === 'conjunction' ? 'orbit' : event.kind === 'transit' ? 'sun' : 'eclipse')}<span>${event.name}<small>${format(event.time)} · ${hour.format(event.time)}</small></span>${icon('arrow-right')}</button>`,
        )
        .join('') +
      '</div>',
    'events',
  )
  const rows = modal.querySelectorAll<HTMLButtonElement>('[data-index]')
  rows.forEach((b, i) => (b.onclick = () => showEvent(i)))
}
$('events').onclick = openEvents
let mission = 0
function quiz() {
  const q = missions[mission]
  if (!q) {
    openModal(
      '¡Misión cumplida!',
      '<div class="award">' +
        icon('medal') +
        '</div><p>Has conseguido las ' +
        missions.length +
        ' estrellas. ¡Ya conoces un montón de mundos!</p><button class="primary" id="again">Volver a jugar</button>',
      'missions',
    )
    $('again').onclick = () => {
      mission = 0
      quiz()
    }
    return
  }
  openModal(
    'Misión ' + (mission + 1) + ' de ' + missions.length,
    '<div class="stars">' +
      missions
        .map((_, i) => '<span class="' + (i < mission ? 'won' : '') + '">' + icon('star') + '</span>')
        .join('') +
      '</div><h2 class="question">' +
      q.question +
      '</h2><div class="answers">' +
      q.options.map(chip).join('') +
      '</div><p role="status" id="feedback"></p>',
    'missions',
  )
  modal.querySelectorAll<HTMLButtonElement>('[data-id]').forEach(
    (b) =>
      (b.onclick = () => {
        if (b.dataset.id !== q.answer) {
          b.disabled = true
          $('feedback').textContent = '¡Casi! Prueba con otro astro.'
        } else {
          mission++
          modal.querySelectorAll<HTMLButtonElement>('[data-id]').forEach((o) => (o.disabled = true))
          b.classList.add('correct')
          modal.querySelector('.stars span:not(.won)')!.classList.add('won')
          $('feedback').innerHTML = '<b>¡Acertaste!</b> ' + q.explanation
          modal.insertAdjacentHTML(
            'beforeend',
            '<button class="primary" id="nextMission">' +
              (mission === missions.length ? 'Ver medalla' : 'Siguiente misión') +
              icon('arrow-right') +
              '</button>',
          )
          $('nextMission').onclick = quiz
          $('nextMission').focus()
          refresh()
        }
      }),
  )
}
$('missions').onclick = quiz
$('view').onclick = () => {
  const options = {
    labels: 'Nombres',
    paths: 'Órbitas',
    rocks: 'Cinturón de asteroides',
    real: 'Distancias proporcionales',
  }
  openModal(
    'Vista del sistema',
    '<div class="rows">' +
      Object.entries(options)
        .map(
          ([k, label]) =>
            '<button data-option="' +
            k +
            '" role="switch" aria-checked="' +
            settings[k as keyof typeof settings] +
            '">' +
            label +
            '<b></b></button>',
        )
        .join('') +
      '</div><p>Para verlos mejor, agrandamos los astros y acercamos las órbitas lejanas. Con distancias proporcionales verás cuánto espacio hay entre los planetas.</p><button class="primary" id="above">Ver desde arriba</button><button class="wide" id="normal">Vista inicial</button>',
    '',
    true,
  )
  modal.querySelectorAll<HTMLButtonElement>('[data-option]').forEach(
    (b) =>
      (b.onclick = () => {
        const k = b.dataset.option as keyof typeof settings
        settings[k] = !settings[k]
        b.setAttribute('aria-checked', String(settings[k]))
        if (k === 'real' || k === 'rocks') overview()
      }),
  )
  $('above').onclick = () => {
    home()
    scene.overhead()
  }
  $('normal').onclick = () => {
    Object.assign(settings, { labels: true, paths: true, rocks: true, real: false })
    home()
  }
}
$('help').onclick = () =>
  openModal(
    'Cómo explorar',
    `<h3>Toca un astro</h3><p>Descubre sus secretos, busca sus lunas o usa el menú Astros para viajar directamente.</p>
<h3>Muévete por el espacio</h3><p>Arrastra el fondo o usa las flechas para girar. Separa dos dedos para acercarte, usa la rueda o pulsa + y −. Para desplazarte por el mapa general, arrastra con dos dedos o con Mayús.</p>
<h3>Viaja en el tiempo</h3><p>Pulsa la fecha para saltar a otro día. Las flechas dobles cambian el sentido y la velocidad. La barra espaciadora pausa el reloj. «Ahora» vuelve al tiempo real de tu dispositivo.</p>
<h3>Acerca de Órbita</h3><p>Las posiciones se calculan con <a href="https://github.com/cosinekitty/astronomy" target="_blank" rel="noopener">Astronomy Engine</a>. Los tamaños, la iluminación y el cinturón son ilustrativos. Las distancias se pueden cambiar en Vista. Pulsa Esc para volver.</p>
<p>Datos de <a href="https://science.nasa.gov/solar-system/" target="_blank" rel="noopener">NASA</a>. Mapas adaptados de <a href="https://www.solarsystemscope.com/textures/" target="_blank" rel="noopener">Solar System Scope</a> (<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>), <a href="https://space.jpl.nasa.gov/tmaps/jupiter.html" target="_blank" rel="noopener">USGS, JPL y Caltech</a> y <a href="https://science.nasa.gov/resource/pluto-global-color-map/" target="_blank" rel="noopener">NASA/JHUAPL/SwRI</a>.</p>
<p><a href="https://commons.wikimedia.org/wiki/File:Ganymede_map_by_Askaniy.png" target="_blank" rel="noopener">Mapa de Ganímedes</a> convertido a JPEG de Askaniy Anpilogov, USGS, Björn Jónsson, NASA/JPL-Caltech/SwRI/MSSS y Brian Swift (<a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noopener">CC BY-SA 3.0</a>).</p>`,
  )
$('closer').onclick = () => scene.magnify(1.38)
$('farther').onclick = () => scene.magnify(1 / 1.38)
$('home').onclick = () => scene.reset()
$('explore').onclick = $('brand').onclick = $('back').onclick = home
if (!document.fullscreenEnabled) $('full').hidden = true
$('full').onclick = async () =>
  document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()
document.onfullscreenchange = () => {
  $('full').innerHTML = icon(document.fullscreenElement ? 'minimize' : 'maximize')
  $('full').setAttribute(
    'aria-label',
    document.fullscreenElement ? 'Salir de pantalla completa' : 'Pantalla completa',
  )
  refresh()
}
window.onkeydown = (e) => {
  if (modal.open || e.ctrlKey || e.metaKey || e.altKey) return
  const keys: Record<string, () => void> = {
    ArrowUp: () => scene.rotate(0, 12),
    ArrowDown: () => scene.rotate(0, -12),
    ArrowRight: () => scene.rotate(12, 0),
    ArrowLeft: () => scene.rotate(-12, 0),
    '+': () => $('closer').click(),
    '=': () => $('closer').click(),
    '-': () => $('farther').click(),
    Escape: home,
    '0': () => scene.reset(),
    ' ': () => $('play').click(),
  }
  if (e.key === ' ' && document.activeElement?.matches('button:focus-visible')) return
  if (Object.hasOwn(keys, e.key)) {
    e.preventDefault()
    keys[e.key]()
  }
}
controls()
// Cap the frame rate on high refresh rate tablets to save battery.
let previous = performance.now()
function frame(now: number) {
  const dt = (now - previous) / 1000
  if (dt < 0.015) {
    requestAnimationFrame(frame)
    return
  }
  previous = now
  if (live) time = Date.now()
  else if (playing) {
    time += rate * Math.min(dt, 1) * 1000
    if (time < minTime || time > maxTime) travel(time)
  }
  updateTime()
  scene.draw(time, now / 1000, dt)
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
