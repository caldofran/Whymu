export type Language = 'es' | 'en'
export let lang: Language = 'es'
try {
  if (localStorage.getItem('orbita-language') === 'en') lang = 'en'
} catch {
  /* Storage is optional. */
}
export const t = (es: string, en: string) => (lang === 'es' ? es : en)
export const locale = () => t('es-ES', 'en-GB')
export function toggleLanguage() {
  lang = lang === 'es' ? 'en' : 'es'
  try {
    localStorage.setItem('orbita-language', lang)
  } catch {
    /* Keep the in-memory preference. */
  }
}
export function format(ms: number) {
  return new Intl.DateTimeFormat(locale(), { day: 'numeric', month: 'short', year: 'numeric' })
    .format(ms)
    .replaceAll(' de ', ' ')
}
export function hour(ms: number, seconds = false) {
  return new Intl.DateTimeFormat(locale(), {
    hour: '2-digit',
    minute: '2-digit',
    second: seconds ? '2-digit' : undefined,
  }).format(ms)
}
export function localizeHeader() {
  document.documentElement.lang = lang
  document.title = 'Órbita · ' + t('Explora el sistema solar', 'Explore the solar system')
  const labels: Record<string, string> = {
    brand: t('Órbita, volver al sistema solar', 'Órbita, back to the solar system'),
    help: t('Cómo explorar', 'How to explore'),
    full: document.fullscreenElement
      ? t('Salir de pantalla completa', 'Exit full screen')
      : t('Pantalla completa', 'Full screen'),
    closer: t('Acercar', 'Zoom in'),
    farther: t('Alejar', 'Zoom out'),
    home: t('Restablecer vista', 'Reset view'),
    catalog: t('Astros', 'Objects'),
    view: t('Vista', 'View'),
    clock: t('Máquina del tiempo', 'Time machine'),
    rewind: t('Retroceder en el tiempo', 'Go back in time'),
    forward: t('Avanzar en el tiempo', 'Go forward in time'),
    language: t('Cambiar a inglés', 'Switch to Spanish'),
  }
  for (const [id, title] of Object.entries(labels))
    document.getElementById(id)!.setAttribute('aria-label', title)
  const text: Record<string, string> = {
    explore: t('Explorar', 'Explore'),
    events: t('Eventos', 'Events'),
    missions: t('Misiones', 'Missions'),
    back: t('Sistema solar', 'Solar system'),
    catalog: labels.catalog,
    view: labels.view,
    language: t('EN', 'ES'),
    track: t('Seguir la ISS', 'Track ISS'),
    model: t('Ver estación', 'See station'),
  }
  for (const [id, name] of Object.entries(text))
    document.querySelector('#' + id + ' span')!.textContent = name
  document
    .querySelector('canvas')
    ?.setAttribute(
      'aria-label',
      t(
        'Vista en tres dimensiones. Arrastra para girar o usa las flechas.',
        '3D view. Drag to rotate or use the arrow keys.',
      ),
    )
}
export const unsupported = () =>
  t(
    'Para ver el mapa en 3D necesitas WebGL 2. Prueba con un navegador actualizado. Mientras tanto, puedes explorar las fichas de Astros y jugar a Misiones.',
    'You need WebGL 2 to see the 3D map. Try an up-to-date browser. You can still explore Objects and play Missions.',
  )
export function helpText() {
  const link = (url: string, name: string) => `<a href="${url}" target="_blank" rel="noopener">${name}</a>`
  return (
    t(
      `<h3>Toca un astro</h3><p>Descubre sus secretos, busca sus lunas o usa el menú Astros para viajar directamente.</p>
<h3>Muévete por el espacio</h3><p>Arrastra el fondo o usa las flechas para girar. Separa dos dedos para acercarte, usa la rueda o pulsa + y −. Para desplazarte por el mapa general, arrastra con dos dedos o con Mayús.</p>
<h3>Viaja en el tiempo</h3><p>Pulsa la fecha para saltar a otro día. Las flechas dobles cambian el sentido y la velocidad. La barra espaciadora pausa el reloj. «Ahora» vuelve al tiempo real de tu dispositivo.</p>
<h3>Sigue la estación espacial</h3><p>Toca ISS y busca el punto amarillo en el mapa. Marca el lugar de la Tierra sobre el que vuela la estación. Arrastra para girar y pulsa «Seguir la ISS» para volver a encontrarla. Con «Ver estación» puedes explorar el modelo en 3D.</p>
<h3>Gana estrellas</h3><p>Elige una aventura en Misiones. Si fallas, lee la pista y prueba otra vez. Pulsa EN para ver la misma pregunta en inglés. ¡Consigue todas las estrellas de una aventura para ganar su medalla!</p>
<h3>Acerca de Órbita</h3>`,
      `<h3>Tap an object</h3><p>Learn its secrets, look for its moons or use the Objects menu to go straight there.</p>
<h3>Move through space</h3><p>Drag the background or use the arrow keys to rotate. Spread two fingers to zoom in, use the scroll wheel or press + and −. To move across the main map, drag with two fingers or hold Shift while dragging.</p>
<h3>Travel through time</h3><p>Tap the date to jump to another day. The double arrows change direction and speed. Press the space bar to pause the clock. Tap Now to return to the time on your device.</p>
<h3>Follow the space station</h3><p>Tap ISS and find the yellow dot on the map. This marks the spot on Earth that the station is flying over. Drag to rotate, then tap Track ISS to find it again. Tap See station to explore the 3D model.</p>
<h3>Earn stars</h3><p>Choose an adventure in Missions. If you miss a question, read the hint and try again. Tap ES to see the same question in Spanish. Earn every star in an adventure to win its medal!</p>
<h3>About Órbita</h3>`,
    ) +
    `<p>${t('Posiciones calculadas con', 'Positions calculated with')} ${link('https://github.com/cosinekitty/astronomy', 'Astronomy Engine')}. ${t('Los tamaños, la iluminación y el cinturón son ilustrativos. Las distancias se pueden cambiar en Vista. Pulsa Esc para volver.', 'Sizes, lighting and the asteroid belt are illustrations. Change distances in View. Press Esc to go back.')}</p>
<p>${t('Órbita de la ISS calculada con', 'ISS orbit calculated with')} ${link('https://github.com/shashwatak/satellite-js', 'satellite.js')}, ${link('https://celestrak.org/', 'CelesTrak')} ${t('y', 'and')} ${link('https://wheretheiss.at/', 'Where the ISS at?')}. ${t('La estación y su altura se amplían para verlas mejor. La demostración solo sirve para imaginar la órbita.', 'The station and its height are enlarged to help you see them. Demo mode only shows what an orbit looks like.')}</p>
<p>${t('Datos de', 'Facts from')} ${link('https://science.nasa.gov/solar-system/', 'NASA')} · ${link('https://www.nasa.gov/international-space-station/', 'ISS')}. ${t('Mapas adaptados de', 'Maps adapted from')} ${link('https://www.solarsystemscope.com/textures/', 'Solar System Scope')} (${link('https://creativecommons.org/licenses/by/4.0/', 'CC BY 4.0')}), ${link('https://space.jpl.nasa.gov/tmaps/jupiter.html', 'USGS, JPL & Caltech')} ${t('y', 'and')} ${link('https://science.nasa.gov/resource/pluto-global-color-map/', 'NASA/JHUAPL/SwRI')}.</p>
<p>${link('https://commons.wikimedia.org/wiki/File:Ganymede_map_by_Askaniy.png', t('Mapa de Ganímedes', 'Ganymede map'))} ${t('convertido a JPEG de', 'converted to JPEG, by')} Askaniy Anpilogov, USGS, Björn Jónsson, NASA/JPL-Caltech/SwRI/MSSS ${t('y', 'and')} Brian Swift (${link('https://creativecommons.org/licenses/by-sa/3.0/', 'CC BY-SA 3.0')}).</p>`
  )
}
