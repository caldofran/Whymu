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
  Satellite,
  Globe,
  Earth,
  MoonStar,
  Search,
  Lightbulb,
} from 'lucide'
import { startScene, settings } from './scene'
import { planets, moons, parent, type Id } from './astro'
import { education } from './education'
import { format, hour, t, lang, toggleLanguage, localizeHeader, helpText, unsupported } from './language'
import { stationPanel, updateStation } from './stationPanel'
import { refreshISS } from './iss'
import type { StationView } from './stationScene'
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
  Satellite,
  Globe,
  Earth,
  MoonStar,
  Search,
  Lightbulb,
}
const icon = (key: string) => '<i data-lucide="' + key + '"></i>'
const refresh = () => createIcons({ icons })
const modal = document.querySelector('dialog')!
const detail = $('detail')
type Destination = Id | 'Belt' | 'ISS'
type Page = { kind: 'body'; id: Destination } | { kind: 'event' | 'milestone'; index: number } | null
let page: Page = null
let { info, missions, events, milestones } = education(lang)
const scene = startScene(showBody, home, () => setStationView('model'))
let live = true,
  playing = true,
  time = Date.now(),
  rate = 1
const minTime = new Date(1900, 0, 1).getTime(),
  maxTime = new Date(2101, 0, 1).getTime() - 1
const rates = [1, 60, 3600, 86400, 604800, 2592000, 31557600]
function speedLabel(value: number) {
  return [
    '1×',
    '1 min/s',
    '1 h/s',
    t('1 día/s', '1 day/s'),
    t('7 días/s', '7 days/s'),
    t('30 días/s', '30 days/s'),
    t('1 año/s', '1 year/s'),
  ][rates.indexOf(value)]
}
const dateText = $('date').querySelector('span')!
let prevMinute = NaN
function updateTime() {
  const minute = Math.floor(time / 60000)
  if (minute === prevMinute) return
  prevMinute = minute
  dateText.innerHTML = format(time) + ' <time>' + hour(time) + '</time>'
}
function controls() {
  $('now').classList.toggle('live', live)
  $('now').innerHTML = live ? '<b></b>' + t('En vivo', 'Live') : t('Ahora', 'Now')
  $('now').title = t('Volver a la hora real', 'Return to the current time')
  $('play').innerHTML = icon(playing ? 'pause' : 'play')
  $('play').setAttribute('aria-label', playing ? t('Pausar', 'Pause') : t('Reproducir', 'Play'))
  $('speed').querySelector('span')!.textContent = (rate < 0 ? '−' : '') + speedLabel(Math.abs(rate))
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
  if (onISS()) updateStation(time, true)
}
function leaveEvent() {
  if (page?.kind === 'event') home()
  else if (page?.kind === 'milestone') showBody('ISS')
}
$('now').onclick = () => {
  leaveEvent()
  time = Date.now()
  live = playing = true
  rate = 1
  controls()
  if (onISS()) updateStation(time, true)
}
$('play').onclick = () => transport(rate, !playing)
const onISS = () => page?.kind === 'body' && page.id === 'ISS'
function accelerate(dir: number) {
  const i = rates.indexOf(Math.abs(rate))
  const first = onISS() ? 1 : 3
  const next =
    i < first ? first : Math.sign(rate) !== dir || !playing ? i : Math.min(i + 1, rates.length - 1)
  transport(dir * rates[next])
}
$('rewind').onclick = () => accelerate(-1)
$('forward').onclick = () => accelerate(1)
function activeTab(tab?: string) {
  const selected =
    tab || (onISS() ? 'iss' : page?.kind === 'event' || page?.kind === 'milestone' ? 'events' : 'explore')
  document.querySelectorAll('nav button').forEach((b) => b.classList.toggle('active', b.id === selected))
}
function openModal(title: string, html: string, nav = '', small = false) {
  modal.classList.toggle('small', small)
  modal.innerHTML = `<div class="title"><h2 id="modal-title" tabindex="-1">${title}</h2>
  ${nav === 'missions' ? '<button class="translate" aria-label="' + $('language').getAttribute('aria-label') + '">' + t('EN', 'ES') + '</button>' : ''}
  <button class="close" aria-label="${t('Cerrar', 'Close')}">${icon('x')}</button></div>${html}`
  modal.querySelector<HTMLButtonElement>('.close')!.onclick = () => modal.close()
  activeTab(nav)
  if (!modal.open) modal.showModal()
  modal.scrollTop = 0
  refresh()
}
modal.onclose = () => {
  if (!modal.open) activeTab()
}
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
    t('Velocidad del tiempo', 'Time speed'),
    '<p>' +
      t('Elige cuánto avanza el reloj en un segundo.', 'How much time should pass in one second?') +
      '</p><div class="rows">' +
      rates
        .map(
          (speed) =>
            `<button data-rate="${speed}">${speed === 1 ? t('Tiempo normal', 'Normal speed') : speedLabel(speed).split('/')[0]}${speed === Math.abs(rate) ? icon('check') : ''}</button>`,
        )
        .join('') +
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
  const label = t('Fecha y hora local', 'Local date and time')
  openModal(
    t('Viaja en el tiempo', 'Time travel'),
    `<form><label>${label}<input aria-label="${label}" type="datetime-local" value="${localValue(time)}" min="1900-01-01T00:00" max="2100-12-31T23:59" required></label>
  <div class="steps">${[-365, -1, 1, 365].map((n) => '<button type="button" data-days="' + n + '">' + (n < 0 ? '−' : '+') + '1 ' + (Math.abs(n) > 1 ? t('año', 'year') : t('día', 'day')) + '</button>').join('')}</div>
  <p>${t('Puedes explorar desde 1900 hasta 2100.', 'You can explore from 1900 to 2100.')}</p><button class="primary">${t('Ir a esta fecha', 'Go to this date')} ${icon('arrow-right')}</button></form>`,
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
    const ms = new Date(input.value).getTime()
    leaveEvent()
    travel(ms)
    modal.close()
  }
}
function home() {
  modal.close()
  overview()
}
function overview() {
  page = null
  detail.hidden = true
  $('back').hidden = true
  $('station-switch').hidden = true
  document.body.classList.remove('inspecting')
  scene.focus(null)
  activeTab()
}
function inspect(content: string) {
  document.body.classList.add('inspecting')
  detail.hidden = false
  $('back').hidden = false
  $('station-switch').hidden = !onISS() || !!$('unsupported')
  detail.innerHTML = `<button class="close" aria-label="${t('Cerrar detalles', 'Close details')}">${icon('x')}</button>${content}`
  detail.querySelector('button')!.onclick = home
  detail.scrollTop = 0
  activeTab()
  refresh()
}
function chip(id: Destination) {
  if (id === 'ISS') return `<button data-id="ISS">${icon('satellite')}ISS</button>`
  const img = id === 'Earth' ? 'earth_daymap' : id === 'Venus' ? 'venus_atmosphere' : id.toLowerCase()
  const map = id === 'Belt' ? '' : '--map:url(/maps/' + img + '.jpg);'
  return `<button data-id="${id}"><b class="mini ${id}" style="${map}--color:${info[id].color}"></b>${info[id].name}</button>`
}
function links(root: HTMLElement) {
  root
    .querySelectorAll<HTMLButtonElement>('[data-id]')
    .forEach((b) => (b.onclick = () => showBody(b.dataset.id as Destination)))
}
function setStationView(view: StationView) {
  $('track').setAttribute('aria-pressed', String(view === 'orbit'))
  $('model').setAttribute('aria-pressed', String(view === 'model'))
  scene.station(view)
}
$('track').onclick = () => setStationView('orbit')
$('model').onclick = () => setStationView('model')
$('iss').onclick = () => showBody('ISS')
function showBody(id: Destination) {
  modal.close()
  page = { kind: 'body', id }
  if (id === 'ISS') {
    setStationView('orbit')
    void refreshISS()
  } else {
    scene.focus(id === 'Belt' ? null : id)
    if (id === 'Belt') settings.rocks = true
  }
  renderPage()
}
const all: Destination[] = ['Sun', ...planets, ...moons, 'Belt', 'ISS']
function renderBody(id: Destination) {
  if (id === 'ISS') {
    inspect(stationPanel(info.ISS))
    $('station-events').onclick = () => openEvents(true)
    $('station-quiz').onclick = () => quiz('ISS')
    $('station-now').onclick = () => {
      $('now').click()
      setStationView('orbit')
    }
    updateStation(time, true)
    return
  }
  const d = info[id]
  const related: Destination[] =
    id === 'Belt'
      ? ['Mars', 'Jupiter']
      : moons.includes(id)
        ? [parent[id]!]
        : moons.filter((m) => parent[m] === id)
  if (id === 'Earth') related.push('ISS')
  const heading =
    id === 'Belt'
      ? t('Sus vecinos', 'Neighbours')
      : moons.includes(id)
        ? t('Gira alrededor de', 'Orbits')
        : id === 'Earth'
          ? t('En órbita', 'In orbit')
          : t('Lunas para explorar', 'Moons to explore')
  inspect(`<strong style="color:${d.color}">${d.type}</strong><h2>${d.name}</h2><p>${d.intro}</p>
  <div class="fact"><strong>${icon('sparkles')} ${t('¿Sabías que…?', 'Did you know?')}</strong>${d.fact}</div>
  <div class="stats"><div>${t('Diámetro', 'Diameter')}<b>${d.diameter}</b></div><div>${t('Una vuelta', 'One orbit')}<b>${d.period}</b></div></div>
  ${related.length ? '<h3>' + heading + '</h3><div class="grid">' + related.map(chip).join('') + '</div>' : ''}
  <button class="primary" id="next">${t('Siguiente astro', 'Next object')} ${icon('arrow-right')}</button>`)
  links(detail)
  $('next').onclick = () => showBody(all[(all.indexOf(id) + 1) % all.length])
}
$('catalog').onclick = () => {
  const group = (title: string, ids: Destination[]) =>
    '<h3>' + title + '</h3><div class="grid">' + ids.map(chip).join('') + '</div>'
  openModal(
    t('Explora los astros', 'Explore space'),
    group(t('Nuestra estrella y los ocho planetas', 'Our star and the eight planets'), [
      'Sun',
      ...planets.slice(0, 8),
    ]) +
      group(t('Satélites naturales', 'Natural satellites'), moons) +
      group(t('Otros destinos', 'Other destinations'), ['ISS', 'Pluto', 'Belt']),
  )
  links(modal)
}
function showEvent(index: number, station: boolean) {
  home()
  page = { kind: station ? 'milestone' : 'event', index }
  travel((station ? milestones : events)[index].time)
  if (station) setStationView('model')
  else scene.align(events[index])
  renderPage()
}
function renderPage() {
  if (!page) return
  if (page.kind === 'body') return renderBody(page.id)
  const { kind, index } = page
  const station = kind === 'milestone'
  const event = (station ? milestones : events)[index]
  const illustration = station
    ? `<small>${t('El modelo muestra la estación moderna. Las piezas se fueron añadiendo durante años.', 'The model shows the modern station. The pieces were added over many years.')}</small>
    <button class="primary" id="today">${icon('satellite')} ${t('Ver la ISS ahora', 'Track the ISS now')}</button>`
    : eventView(events[index], lang) +
      '<small>' +
      t('Esquema sin escala del momento indicado.', 'Diagram of this moment, not to scale.') +
      '</small>'
  inspect(`<strong>${station ? 'ISS · ' : ''}${format(event.time)} · ${hour(event.time)}</strong><h2>${event.name}</h2><p>${event.description}</p>
  ${illustration}
  <button id="repeat" class="${station ? 'wide' : 'primary'}">${icon('clock-3')} ${t('Volver al instante', 'Return to this moment')}</button>
  <button id="other" class="wide">${t('Ver otros eventos', 'More events')} ${icon('calendar-days')}</button>`)
  if (station) $('today').onclick = () => $('now').click()
  $('repeat').onclick = () => showEvent(index, station)
  $('other').onclick = () => openEvents(station)
}
function openEvents(onlyStation = false) {
  const rows = (station: boolean) =>
    (station ? milestones : events)
      .map((event, i) => {
        const glyph = station
          ? 'satellite'
          : events[i].kind === 'conjunction'
            ? 'orbit'
            : events[i].kind === 'transit'
              ? 'sun'
              : 'eclipse'
        return `<button data-${station ? 'milestone' : 'index'}="${i}">${icon(glyph)}<span>${event.name}<small>${format(event.time)} · ${hour(event.time)}</small></span>${icon('arrow-right')}</button>`
      })
      .join('')
  openModal(
    onlyStation ? t('Historia de la ISS', 'ISS history') : t('Eventos astronómicos', 'Space events'),
    `<p>${t('Elige un momento para explorarlo. Las horas son locales.', 'Pick a moment to explore. Times are local.')}</p>
    ${onlyStation ? '' : '<h3>' + t('Estación Espacial Internacional', 'International Space Station') + '</h3>'}
    <div class="rows events">${rows(true)}</div>
    ${onlyStation ? '' : '<h3>' + t('Eclipses y alineaciones', 'Eclipses and alignments') + '</h3><div class="rows events">' + rows(false) + '</div>'}`,
    'events',
  )
  modal
    .querySelectorAll<HTMLButtonElement>('[data-index]')
    .forEach((b, i) => (b.onclick = () => showEvent(i, false)))
  modal
    .querySelectorAll<HTMLButtonElement>('[data-milestone]')
    .forEach((b, i) => (b.onclick = () => showEvent(i, true)))
}
$('events').onclick = () => openEvents()
const missionPacks = [
  { id: 'classic', es: 'Gran viaje', en: 'Grand tour', glyph: 'rocket' },
  { id: 'planets', es: 'Viaje planetario', en: 'Planet trip', glyph: 'orbit' },
  { id: 'moons', es: 'Lunas misteriosas', en: 'Mystery moons', glyph: 'moon-star' },
  { id: 'detective', es: 'Detectives del espacio', en: 'Space detectives', glyph: 'search' },
] as const
type MissionPack = (typeof missionPacks)[number]['id'] | 'ISS'
type Progress = { index: number; wrong: Set<string>; won: boolean }
function fresh(): Progress {
  return { index: 0, wrong: new Set(), won: false }
}
const missionProgress: Record<MissionPack, Progress> = {
  classic: fresh(),
  planets: fresh(),
  moons: fresh(),
  detective: fresh(),
  ISS: fresh(),
}
function questionsFor(pack: MissionPack) {
  return missions.filter(({ topic }) =>
    pack === 'classic' ? topic === undefined || topic === 'ISS' : topic === pack,
  )
}
function earnedStars(progress: Progress) {
  return progress.index + Number(progress.won)
}
function translateMissions(render: () => void) {
  modal.querySelector<HTMLButtonElement>('.translate')!.onclick = () => {
    changeLanguage()
    render()
    modal.querySelector<HTMLButtonElement>('.translate')!.focus()
  }
}
function openMissions() {
  const cards = missionPacks.map(({ id, es, en, glyph }) => {
    const total = questionsFor(id).length
    const progress = missionProgress[id]
    const count = earnedStars(progress)
    const complete = progress.index === total
    return `<button class="mission-pack" data-pack="${id}">
      <span class="pack-icon" aria-hidden="true">${icon(glyph)}</span>
      <strong>${t(es, en)}</strong>
      <span class="pack-progress${count ? ' won' : ''}">${icon('star')}${t(`${count} de ${total} estrellas`, `${count} of ${total} stars`)}</span>
      <span class="pack-action${complete ? ' won' : ''}" aria-hidden="true">${icon(complete ? 'medal' : 'arrow-right')}</span>
    </button>`
  })
  openModal(
    t('Misiones', 'Missions'),
    `<p>${t('Elige tu aventura', 'Choose your adventure')}</p><div class="mission-packs">${cards.join('')}</div>`,
    'missions',
  )
  modal.querySelectorAll<HTMLButtonElement>('[data-pack]').forEach((button) => {
    button.onclick = () => {
      quiz(button.dataset.pack as MissionPack)
      $('modal-title').focus()
    }
  })
  translateMissions(openMissions)
}
function quiz(pack: MissionPack) {
  const progress = missionProgress[pack]
  const questions = questionsFor(pack)
  const q = questions[progress.index]
  const back = `<button class="wide" id="allMissions">${icon('arrow-left')}${t('Todas las misiones', 'All missions')}</button>`
  if (!q) {
    openModal(
      t('¡Misión cumplida!', 'Mission complete!'),
      `<div class="award">${icon('medal')}</div>
    <p>${t('Has conseguido las ' + questions.length + ' estrellas. ¡Gran trabajo!', 'You earned all ' + questions.length + ' stars. Great job!')}</p>
    <button class="primary" id="again">${t('Volver a jugar', 'Play again')}</button>${back}`,
      'missions',
    )
    $('again').onclick = () => {
      missionProgress[pack] = fresh()
      quiz(pack)
      $('modal-title').focus()
    }
  } else {
    const count = earnedStars(progress)
    const stars = questions
      .map((_, i) => '<span class="' + (i < count ? 'won' : '') + '">' + icon('star') + '</span>')
      .join('')
    const title =
      (pack === 'ISS' ? 'ISS · ' : '') +
      t('Misión ', 'Mission ') +
      (progress.index + 1) +
      t(' de ', ' of ') +
      questions.length
    const hint = `<span class="mission-hint">${icon('lightbulb')}<span><b>${t('Pista', 'Hint')}</b> ${q.hint}</span></span>`
    const feedback = progress.won
      ? '<b>' + t('¡Acertaste!', 'Correct!') + '</b> ' + q.explanation
      : progress.wrong.size
        ? t('¡Casi! Prueba otra vez.', 'Almost! Try again.') + hint
        : ''
    openModal(
      title,
      `<div class="stars">${stars}</div><h2 class="question">${q.question}</h2><div class="answers">${q.options.map(chip).join('')}</div>
      <p role="status" id="feedback">${feedback}</p>
      ${progress.won ? '<button class="primary" id="nextMission">' + (count === questions.length ? t('Ver medalla', 'See medal') : t('Siguiente misión', 'Next mission')) + icon('arrow-right') + '</button>' : ''}${back}`,
      'missions',
    )
    modal.querySelectorAll<HTMLButtonElement>('[data-id]').forEach((b) => {
      const answer = b.dataset.id!
      b.disabled = progress.won || progress.wrong.has(answer)
      b.classList.toggle('correct', progress.won && answer === q.answer)
      b.onclick = () => {
        if (answer === q.answer) progress.won = true
        else progress.wrong.add(answer)
        quiz(pack)
        modal.querySelector<HTMLButtonElement>('#nextMission, .answers button:enabled')?.focus()
      }
    })
    if (progress.won)
      $('nextMission').onclick = () => {
        progress.index++
        progress.won = false
        progress.wrong.clear()
        quiz(pack)
        $('modal-title').focus()
      }
  }
  $('allMissions').onclick = () => {
    openMissions()
    const target = pack === 'ISS' ? 'classic' : pack
    modal.querySelector<HTMLButtonElement>(`[data-pack="${target}"]`)!.focus()
  }
  translateMissions(() => quiz(pack))
}
$('missions').onclick = openMissions
$('view').onclick = () => {
  const options = {
    labels: t('Nombres', 'Names'),
    paths: t('Órbitas', 'Orbits'),
    rocks: t('Cinturón de asteroides', 'Asteroid belt'),
    real: t('Distancias proporcionales', 'Proportional distances'),
  }
  openModal(
    t('Vista del sistema', 'System view'),
    '<div class="rows">' +
      Object.entries(options)
        .map(
          ([k, label]) =>
            `<button data-option="${k}" role="switch" aria-checked="${settings[k as keyof typeof settings]}">${label}<b></b></button>`,
        )
        .join('') +
      `</div><p>${t('Para verlos mejor, agrandamos los astros y acercamos las órbitas lejanas. Con distancias proporcionales verás cuánto espacio hay entre los planetas.', 'We make objects bigger and bring distant orbits closer so you can see them. Turn on proportional distances to see how far apart the planets really are.')}</p>
    <button class="primary" id="above">${t('Ver desde arriba', 'View from above')}</button><button class="wide" id="normal">${t('Vista inicial', 'Original view')}</button>`,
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
$('help').onclick = () => openModal(t('Cómo explorar', 'How to explore'), helpText())
$('closer').onclick = () => scene.magnify(1.38)
$('farther').onclick = () => scene.magnify(1 / 1.38)
$('home').onclick = () => scene.reset()
$('explore').onclick = $('brand').onclick = $('back').onclick = home
if (!document.fullscreenEnabled) $('full').hidden = true
$('full').onclick = async () =>
  document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()
document.onfullscreenchange = () => {
  $('full').innerHTML = icon(document.fullscreenElement ? 'minimize' : 'maximize')
  localizeHeader()
  refresh()
}
function applyLanguage() {
  localizeHeader()
  scene.localize(lang, unsupported())
  prevMinute = NaN
  controls()
}
function changeLanguage() {
  toggleLanguage()
  ;({ info, missions, events, milestones } = education(lang))
  applyLanguage()
  const scroll = detail.scrollTop
  renderPage()
  detail.scrollTop = scroll
}
$('language').onclick = changeLanguage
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
applyLanguage()
function checkFeed() {
  if (onISS() && !document.hidden) void refreshISS()
}
setInterval(checkFeed, 60000)
document.addEventListener('visibilitychange', checkFeed)
window.addEventListener('online', () => {
  if (onISS()) void refreshISS(true)
})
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
  if (onISS()) updateStation(time)
  scene.draw(time, now / 1000, dt)
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
