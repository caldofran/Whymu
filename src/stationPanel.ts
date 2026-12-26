import { stationFrame, ISS_LAUNCH_MS, type TrackSample } from './iss'
import { t, format, hour, locale } from './language'
import type { education } from './education'

import cities from './cities.json'

// Great-circle distance from the ground point to a reference city. Natural
// Earth, Populated Places 1:110m. No device location or geocoding service.
function cityReference(latitude: number, longitude: number) {
  const rad = Math.PI / 180
  const lat = latitude * rad
  let nearest = Infinity,
    city = ''
  for (const [es, en, , y, x] of cities as [string, string, string, number, number][]) {
    const value =
      Math.sin(((latitude - y) * rad) / 2) ** 2 +
      Math.cos(lat) * Math.cos(y * rad) * Math.sin(((longitude - x) * rad) / 2) ** 2
    if (value >= nearest) continue
    nearest = value
    city = t(es, en)
  }
  const km = Math.round(12742 * Math.asin(Math.sqrt(nearest))).toLocaleString(locale())
  return t(
    'El punto amarillo está a unos ' + km + ' km de ' + city + '.',
    'The yellow dot is about ' + km + ' km from ' + city + '.',
  )
}
export function stationPanel(data: ReturnType<typeof education>['info']['ISS']) {
  return `<strong style="color:${data.color}">${data.type}</strong>
    <h2>ISS</h2>
    <div id="telemetry">
      <b id="signal"></b>
      <div id="ground">
        <svg id="map" viewBox="0 0 360 180" role="img" aria-label="${t('Posición de la ISS sobre el mapa del mundo', 'ISS position on the world map')}">
          <path id="pass" fill="none" stroke="#ffe073" stroke-width="1.8" stroke-dasharray="4 3"/>
          <g id="dot"><circle r="11" fill="#ffdb6c55"/><circle r="5" stroke="#17142a" stroke-width="2" fill="#ffdb6c"/></g>
        </svg>
        <div id="position"></div>
        <div class="stats"><div>${t('Altitud', 'Altitude')}<b id="altitude"></b></div><div>${t('Velocidad', 'Speed')}<b id="velocity"></b></div></div>
      </div>
      <small id="reference"></small><small id="source"></small>
      <button class="wide" id="station-now">${t('Volver a la hora real', 'Back to real time')}</button>
    </div>
    <p>${data.intro}</p>
    <div class="fact"><strong><i data-lucide="sparkles"></i> ${t('¿Sabías que…?', 'Did you know?')}</strong>${data.fact}</div>
    <div class="stats"><div>${t('Longitud', 'Length')}<b>${data.diameter}</b></div><div>${t('Una vuelta', 'One orbit')}<b>${data.period}</b></div></div>
    <button id="station-quiz" class="primary"><i data-lucide="rocket"></i>${t('Misiones de la ISS', 'ISS missions')}</button>
    <button id="station-events" class="wide"><i data-lucide="calendar-days"></i>${t('Historia de la ISS', 'ISS history')}</button>`
}
const $ = (id: string) => document.getElementById(id)!
let previous = NaN
let lastRoute: TrackSample[] | undefined

let lastPaint = 0
export function updateStation(time: number, force = false) {
  const now = performance.now()
  if (!force && (now - lastPaint < 90 || (Math.floor(time / 1000) === previous && now - lastPaint < 1000)))
    return
  const { fix, track } = stationFrame(time)
  previous = Math.floor(time / 1000)
  lastPaint = now
  const missing = time < ISS_LAUNCH_MS
  const demo = fix.mode === 'demo'
  $('ground').hidden = missing
  $('reference').hidden = missing || demo
  $('station-now').hidden = !demo || Math.abs(Date.now() - time) < 10000
  $('model').toggleAttribute('disabled', missing)
  $('signal').classList.toggle('demo', demo)
  $('signal').textContent = missing
    ? t('Aún no había despegado', 'Not yet launched')
    : (demo ? t('Órbita de ejemplo', 'Demo orbit') : t('Posición estimada', 'Estimated position')) +
      ' · ' +
      hour(time, true)
  if (missing) {
    $('source').textContent =
      t('La primera pieza despegó el ', 'The first piece launched on ') +
      format(ISS_LAUNCH_MS) +
      ' · ' +
      hour(ISS_LAUNCH_MS) +
      t(' (hora local).', ' (local time).')
    return
  }
  const coord = (number: number, positive: string, negative: string) =>
    Math.abs(number).toLocaleString(locale(), { maximumFractionDigits: 2, minimumFractionDigits: 2 }) +
    '° ' +
    (number < 0 ? negative : positive)
  if (!demo) $('reference').textContent = cityReference(fix.lat, fix.lon)
  $('position').textContent = coord(fix.lat, 'N', 'S') + '  ·  ' + coord(fix.lon, 'E', t('O', 'W'))
  $('altitude').textContent = Math.round(fix.altitude).toLocaleString(locale()) + ' km'
  $('velocity').textContent = Math.round(fix.speed).toLocaleString(locale()) + ' km/h'
  $('dot').setAttribute('transform', `translate(${180 + fix.lon},${90 - fix.lat})`)
  $('source').textContent = demo
    ? t(
        'Sin datos válidos para esta hora. La ruta y las cifras son un ejemplo.',
        'No valid data for this time. The path and numbers are an example.',
      )
    : t('Datos orbitales de ', 'Orbital data from ') +
      fix.source +
      ' · ' +
      format(fix.epoch!) +
      ' · ' +
      hour(fix.epoch!)
  if (force || lastRoute !== track) {
    lastRoute = track
    let x = Infinity,
      route = ''
    for (const { fix: sample } of track) {
      const next = 180 + sample.lon
      route += (Math.abs(next - x) > 180 ? 'M' : 'L') + next.toFixed(2) + ' ' + (90 - sample.lat).toFixed(2)
      x = next
    }
    $('pass').setAttribute('d', route)
  }
}
