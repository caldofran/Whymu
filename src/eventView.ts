import type { events } from './astro'
import type { Language } from './language'

type Event = (typeof events)[number]

type Illustration = {
  space: string
  sky: string
  skyLabel: string
  spaceDescription: string
}

const light = '#ffcb79'
const guide = '#a4accf'
const orbitLine = '#7b83a8'
const moonColor = '#d5d9ec'

const translations = {
  es: {
    sun: 'Sol',
    earth: 'Tierra',
    moon: 'Luna',
    mercury: 'Mercurio',
    jupiter: 'Júpiter',
    saturn: 'Saturno',
    shadow: 'Sombra',
    inSpace: 'En el espacio',
    fromEarth: 'Desde la Tierra',
    annular: 'Un anillo de Sol',
    corona: 'La corona del Sol',
    solarDescription: 'La Luna está entre el Sol y la Tierra y su sombra cae sobre la Tierra.',
    brightEdge: 'Queda un borde brillante',
    barelyDarker: 'Casi no cambia el brillo',
    aLittleDarker: 'Pierde un poco de brillo',
    redMoon: 'La Luna se vuelve roja',
    lunarDescription: 'La Tierra está entre el Sol y la Luna. La Luna cruza la sombra de la Tierra.',
    dot: 'Un puntito sobre el Sol',
    transitDescription: 'Mercurio se cruza entre el Sol y la Tierra.',
    twoLights: 'Dos luces muy juntas',
    conjunctionDescription: 'Desde la Tierra, Júpiter y Saturno quedan casi en la misma dirección.',
  },
  en: {
    sun: 'Sun',
    earth: 'Earth',
    moon: 'Moon',
    mercury: 'Mercury',
    jupiter: 'Jupiter',
    saturn: 'Saturn',
    shadow: 'Shadow',
    inSpace: 'In space',
    fromEarth: 'From Earth',
    annular: 'A ring of sunlight',
    corona: 'The Sun’s corona',
    solarDescription: 'The Moon is between the Sun and Earth. Its shadow falls on Earth.',
    brightEdge: 'One edge stays bright',
    barelyDarker: 'The Moon barely dims',
    aLittleDarker: 'The Moon dims a little',
    redMoon: 'The Moon turns red',
    lunarDescription: 'Earth is between the Sun and the Moon. The Moon passes through Earth’s shadow.',
    dot: 'A dot crossing the Sun',
    transitDescription: 'Mercury passes between the Sun and Earth.',
    twoLights: 'Two lights close together',
    conjunctionDescription:
      'From Earth, Jupiter and Saturn look like they are in almost the same direction.',
  },
}

type Copy = (typeof translations)[Language]

const annularDates = new Set(['2026-02-17', '2027-02-06'])
const lunarTypes: Partial<Record<string, 'partial' | 'penumbral'>> = {
  '2026-08-28': 'partial',
  '2027-02-20': 'penumbral',
  '2027-07-18': 'penumbral',
  '2027-08-17': 'penumbral',
}

function sphere(x: number, y: number, radius: number, id: string, surface: string, edge: string) {
  return `<circle cx="${x}" cy="${y}" r="${radius}" fill="url(#${id}-${surface})" stroke="${edge}" stroke-width=".75"/>`
}

function label(x: number, name: string) {
  return `<text x="${x}" y="98" text-anchor="middle" fill="#ecedfa" font-size="12" font-weight="800">${name}</text>`
}

function earth(x: number, id: string) {
  return `<g transform="translate(${x} 59)">
    <circle r="16" fill="url(#${id}-earth)" stroke="#77aaf2" stroke-width=".75"/>
    <path d="M-14 -5l5-6 7-1 4 3-4 3 2 3-4 4-5-1-2-3z M-4 3l6 1 4 4-3 5-4 2-1-6-3-3z M8 -7l4 4 1 7-4-1-2-4z" fill="#79d3ac" opacity=".8"/>
    <path d="M0 -16a16 16 0 0 1 0 32 11 16 0 0 0 0-32Z" fill="#12152c" opacity=".55"/>
  </g>`
}

function sun(id: string) {
  return `<circle cx="42" cy="59" r="26" fill="none" stroke="#fba85b" opacity=".18"/>
    ${sphere(42, 59, 21, id, 'sun', '#ffe6ad')}`
}

function solar(date: string, id: string, copy: Copy): Illustration {
  const annular = annularDates.has(date)
  const shadow = annular ? 'M137 51L213 59L248 55V63L213 59L137 67Z' : 'M137 51L248 57V61L137 67Z'
  const corona = annular
    ? ''
    : `
    <circle cx="250" cy="140" r="29" fill="url(#${id}-corona)"/>
    <path d="M247 116Q253 120 259 122 M265 148Q273 149 274 154 M226 146Q230 144 233 141 M230 126Q234 127 238 124" fill="none" stroke="#ffe0a6" stroke-width="1" opacity=".5"/>`

  return {
    space: `<path d="M65 46L135 55L247 37V81L135 63L65 72" fill="none" stroke="${light}" stroke-width=".9" opacity=".4"/>
      <path d="M137 51L248 37V81L137 67Z" fill="#9389cb" opacity=".23"/>
      <path d="${shadow}" fill="#101025" stroke="#ac9ef4" stroke-width=".8"/>
      ${sun(id)}
      ${sphere(137, 59, 8, id, 'moon', '#b6b0d1')}
      ${earth(263, id)}
      <circle cx="247" cy="59" r="3" fill="#c1b3ff" stroke="#12152c" stroke-width="1"/>
      <text x="192" y="85" fill="#c6b8fa" font-size="10">${copy.shadow}</text>
      ${label(42, copy.sun)}${label(137, copy.moon)}${label(263, copy.earth)}`,
    sky: `${corona}
      ${sphere(250, 140, annular ? 19 : 17, id, 'sun', '#ffe6ad')}
      <circle cx="250" cy="140" r="${annular ? 14 : 16.5}" fill="#111223"/>`,
    skyLabel: annular ? copy.annular : copy.corona,
    spaceDescription: copy.solarDescription,
  }
}

function lunar(date: string, id: string, copy: Copy): Illustration {
  const partial = lunarTypes[date] === 'partial'
  const penumbral = lunarTypes[date] === 'penumbral'
  const grazing = date === '2027-07-18'
  const deeperPenumbra = date === '2027-02-20'
  const moonY = grazing ? 21 : penumbral ? (deeperPenumbra ? 39 : 33) : partial ? 51 : 59
  const moonFill = penumbral || partial ? 'moon' : 'redMoon'
  const eclipse = partial
    ? `<path d="M228 129Q248 120 272 129V164H225Z" fill="#38203d" opacity=".9" clip-path="url(#${id}-skyMoon)"/>`
    : ''
  const skyLabel = partial
    ? copy.brightEdge
    : penumbral
      ? grazing
        ? copy.barelyDarker
        : copy.aLittleDarker
      : copy.redMoon

  return {
    space: `<path d="M64 46L152 43L296 27V89L152 75L64 72Z" fill="#9389cb" opacity=".18"/>
      <path d="M152 43L296 27V89L152 75Z" fill="none" stroke="#a398d6" stroke-width=".75" opacity=".65"/>
      <path d="M152 43L296 46V72L152 75Z" fill="#16172f" stroke="#aca0ef" stroke-width=".8"/>
      ${sun(id)}
      ${earth(152, id)}
      ${sphere(263, moonY, 10, id, moonFill, moonColor)}
      <path d="M263 ${moonY + 13}V84" stroke="${guide}" stroke-width=".75" stroke-dasharray="2 2"/>
      <text x="186" y="87" fill="#c6b8fa" font-size="10">${copy.shadow}</text>
      ${label(42, copy.sun)}${label(152, copy.earth)}${label(263, copy.moon)}`,
    sky: `<clipPath id="${id}-skyMoon"><circle cx="250" cy="140" r="19"/></clipPath>
      ${sphere(250, 140, 19, id, moonFill, partial ? '#b798a8' : moonColor)}
      ${penumbral && !grazing ? `<circle cx="250" cy="140" r="18.7" fill="url(#${id}-penumbraMoon)" opacity="${deeperPenumbra ? 0.48 : 0.22}"/>` : ''}
      <g clip-path="url(#${id}-skyMoon)" fill="#66607d" opacity=".35">
        <ellipse cx="243" cy="134" rx="8" ry="3" transform="rotate(-25 243 134)"/>
        <ellipse cx="253" cy="144" rx="4" ry="7" transform="rotate(-24 253 144)"/>
        <circle cx="242" cy="149" r="2.5"/><circle cx="259" cy="131" r="3"/>
      </g>
      ${eclipse}`,
    skyLabel,
    spaceDescription: copy.lunarDescription,
  }
}

function transit(date: string, id: string, copy: Copy): Illustration {
  // At maximum transit the separation is 76″ in 2019 and 572″ in 2032,
  // about 8% and 59% of the Sun's apparent radius.
  // https://eclipse.gsfc.nasa.gov/transit/catalog/MercuryCatalog.html
  const nearCenter = date === '2019-11-11'
  return {
    space: `<path d="M64 59H246" stroke="${light}" stroke-width="1.25" stroke-dasharray="4 4" opacity=".75"/>
      ${sun(id)}
      ${sphere(137, 59, 5, id, 'moon', '#dad3bd')}
      ${earth(263, id)}
      ${label(42, copy.sun)}${label(137, copy.mercury)}${label(263, copy.earth)}`,
    sky: `${sphere(250, 140, 21, id, 'sun', '#ffe6ad')}
      <circle cx="${nearCenter ? 250 : 246}" cy="${nearCenter ? 141.6 : 152}" r="2" fill="#12152c"/>`,
    skyLabel: copy.dot,
    spaceDescription: copy.transitDescription,
  }
}

function conjunction(id: string, copy: Copy): Illustration {
  return {
    space: `<path d="M62 59L276 43M62 59L276 53" fill="none" stroke="${orbitLine}" stroke-width=".85" stroke-dasharray="4 4"/>
      ${earth(47, id)}
      ${sphere(151, 53, 14, id, 'jupiter', '#fbd3a8')}
      <path d="M139 47Q151 49 163 47M138 53Q151 57 164 53M141 61Q151 63 161 61" fill="none" stroke="#ab684e" stroke-width="1.8" opacity=".75"/>
      ${sphere(263, 44, 11, id, 'saturn', '#fee2a8')}
      <ellipse cx="263" cy="44" rx="18" ry="4" fill="none" stroke="#ead5a9" stroke-width="1.7" transform="rotate(-19 263 44)"/>
      ${label(47, copy.earth)}${label(151, copy.jupiter)}${label(263, copy.saturn)}`,
    sky: `<circle cx="239" cy="143" r="10" fill="#ffd7a3" opacity=".13"/>
      <circle cx="239" cy="143" r="4" fill="#fff1d2"/>
      <circle cx="250" cy="135" r="2.4" fill="#e9c98b"/>
      <path d="M222 131h.01M273 136h.01M260 150h.01M227 151h.01" stroke="#a9adc9" stroke-width="1.3" stroke-linecap="round"/>`,
    skyLabel: copy.twoLights,
    spaceDescription: copy.conjunctionDescription,
  }
}

export function eventView(event: Event, lang: Language = 'es'): string {
  const id = `event-view-${event.time}`
  const date = new Date(event.time).toISOString().slice(0, 10)
  const copy = translations[lang]
  const pictures = { solar, lunar, transit }
  const { space, sky, skyLabel, spaceDescription } =
    event.kind === 'conjunction' ? conjunction(id, copy) : pictures[event.kind](date, id, copy)

  return `<svg xmlns="http://www.w3.org/2000/svg" width="310" height="174" viewBox="0 0 310 174"
    role="img" xml:lang="${lang}" aria-labelledby="${id}-title ${id}-description"
    style="display:block;width:100%;max-width:310px;height:auto;font-family:'Nunito Variable',Nunito,sans-serif">
    <title id="${id}-title">${event.name}</title>
    <desc id="${id}-description">${spaceDescription} ${copy.fromEarth}. ${skyLabel}.</desc>
    <defs>
      <radialGradient id="${id}-sun" cx="30%" cy="28%" r="76%">
        <stop stop-color="#fff5bb"/><stop offset=".46" stop-color="#ffc56b"/><stop offset="1" stop-color="#f39044"/>
      </radialGradient>
      <radialGradient id="${id}-earth" cx="35%" cy="30%" r="72%">
        <stop stop-color="#91d3ff"/><stop offset=".62" stop-color="#367eb7"/><stop offset="1" stop-color="#294073"/>
      </radialGradient>
      <radialGradient id="${id}-moon" cx="34%" cy="30%" r="73%">
        <stop stop-color="#efedf4"/><stop offset=".7" stop-color="#c1bdd0"/><stop offset="1" stop-color="#8e89ae"/>
      </radialGradient>
      <linearGradient id="${id}-penumbraMoon" x2="0" y2="100%">
        <stop stop-color="#26213c" stop-opacity="0"/><stop offset="1" stop-color="#26213c"/>
      </linearGradient>
      <radialGradient id="${id}-redMoon" cx="31%" cy="29%" r="74%">
        <stop stop-color="#ffab87"/><stop offset=".58" stop-color="#c66550"/><stop offset="1" stop-color="#723448"/>
      </radialGradient>
      <radialGradient id="${id}-corona">
        <stop offset=".48" stop-color="#fff4c9"/><stop offset=".71" stop-color="#ffdfa1" stop-opacity=".38"/>
        <stop offset="1" stop-color="#ffac7b" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="${id}-jupiter" cx="30%" cy="25%" r="78%">
        <stop stop-color="#ffe2c6"/><stop offset="1" stop-color="#c38369"/>
      </radialGradient>
      <radialGradient id="${id}-saturn" cx="30%" cy="25%" r="78%">
        <stop stop-color="#fff0bc"/><stop offset="1" stop-color="#ba9369"/>
      </radialGradient>
    </defs>
    <rect x=".5" y=".5" width="309" height="173" rx="14" fill="#12152c" stroke="#373a5b"/>
    <path d="M15 108H295" stroke="#333754"/>
    <text x="15" y="21" fill="#bbc3e5" font-size="11.5" font-weight="800">${copy.inSpace}</text>
    ${space}
    <text x="15" y="136" fill="#bbc3e5" font-size="11.5" font-weight="800">${copy.fromEarth}</text>
    <text x="15" y="154" fill="#f3f2ff" font-size="13.5" font-weight="850">${skyLabel}</text>
    ${sky}
  </svg>`
}
