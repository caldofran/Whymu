import {
  AstroTime,
  Body,
  GeoMoon,
  GeoMoonState,
  HelioState,
  HelioVector,
  JupiterMoons,
  KM_PER_AU,
  MassProduct,
  RotateState,
  RotationAxis,
  Rotation_EQJ_ECL,
} from 'astronomy-engine'

const planetIds = [
  'Mercury',
  'Venus',
  'Earth',
  'Mars',
  'Jupiter',
  'Saturn',
  'Uranus',
  'Neptune',
  'Pluto',
] as const
const galileanIds = ['Io', 'Europa', 'Ganymede', 'Callisto'] as const
type GalileanId = (typeof galileanIds)[number]
type PlanetId = (typeof planetIds)[number]
export type Id = 'Sun' | PlanetId | 'Moon' | GalileanId
type Point = [number, number, number]

export const planets: Id[] = [...planetIds]
export const moons: Id[] = ['Moon', ...galileanIds]
export const parent: Partial<Record<Id, Id>> = {
  Mercury: 'Sun',
  Venus: 'Sun',
  Earth: 'Sun',
  Mars: 'Sun',
  Jupiter: 'Sun',
  Saturn: 'Sun',
  Uranus: 'Sun',
  Neptune: 'Sun',
  Pluto: 'Sun',
  Moon: 'Earth',
  Io: 'Jupiter',
  Europa: 'Jupiter',
  Ganymede: 'Jupiter',
  Callisto: 'Jupiter',
}

const equatorialToEcliptic = Rotation_EQJ_ECL()
const cosObliquity = equatorialToEcliptic.rot[1][1]
const sinObliquity = equatorialToEcliptic.rot[2][1]
const radiansPerDegree = Math.PI / 180

function ecliptic({ x, y, z }: { x: number; y: number; z: number }): Point {
  return [x, y * cosObliquity + z * sinObliquity, z * cosObliquity - y * sinObliquity]
}

// GM in km³/s² from JPL's JUP365 solution. The prime meridians and their
// periodic corrections come from the IAU model in the NAIF kernel pck00011.
// https://ssd.jpl.nasa.gov/sats/phys_par/sep.html
// https://naif.jpl.nasa.gov/pub/naif/generic_kernels/pck/pck00011.tpc
const galilean = {
  Io: {
    key: 'io',
    gm: 5959.91547,
    angle: 200.39,
    rate: 203.4889538,
    terms: [
      ['J3', -0.085],
      ['J4', -0.022],
    ],
  },
  Europa: {
    key: 'europa',
    gm: 3202.7121,
    angle: 36.022,
    rate: 101.3747235,
    terms: [
      ['J4', -0.98],
      ['J5', -0.054],
      ['J6', -0.014],
      ['J7', -0.008],
    ],
  },
  Ganymede: {
    key: 'ganymede',
    gm: 9887.83275,
    angle: 44.064,
    rate: 50.3176081,
    terms: [
      ['J4', 0.033],
      ['J5', -0.389],
      ['J6', -0.082],
    ],
  },
  Callisto: {
    key: 'callisto',
    gm: 7179.2834,
    angle: 259.51,
    rate: 21.5710715,
    terms: [
      ['J5', 0.061],
      ['J6', -0.533],
      ['J8', -0.009],
    ],
  },
} as const

const jupiterAngles = {
  J3: [283.9, 4850.7],
  J4: [355.8, 1191.3],
  J5: [119.9, 262.1],
  J6: [229.8, 64.3],
  J7: [352.25, 2382.6],
  J8: [113.35, 6070.0],
} as const
const jupiterGm = 126686531.9
const gmConversion = 86400 ** 2 / KM_PER_AU ** 3
const solarGm = MassProduct(Body.Sun)
const earthMoonGm = MassProduct(Body.EMB)

let lastJupiterMoons: { ms: number; values: ReturnType<typeof JupiterMoons> } | undefined

function jupiterMoonsAt(time: AstroTime) {
  const ms = time.date.getTime()
  if (lastJupiterMoons?.ms !== ms) {
    lastJupiterMoons = { ms, values: JupiterMoons(time) }
  }
  return lastJupiterMoons.values
}

function isGalilean(id: Id): id is GalileanId {
  return id in galilean
}

/** Parent-relative positions in AU, in the J2000 mean ecliptic frame. */
export function positions(date: Date): Record<Id, Point> {
  const time = new AstroTime(date)
  const jovian = jupiterMoonsAt(time)
  return {
    Sun: [0, 0, 0],
    Mercury: ecliptic(HelioVector(Body.Mercury, time)),
    Venus: ecliptic(HelioVector(Body.Venus, time)),
    Earth: ecliptic(HelioVector(Body.Earth, time)),
    Mars: ecliptic(HelioVector(Body.Mars, time)),
    Jupiter: ecliptic(HelioVector(Body.Jupiter, time)),
    Saturn: ecliptic(HelioVector(Body.Saturn, time)),
    Uranus: ecliptic(HelioVector(Body.Uranus, time)),
    Neptune: ecliptic(HelioVector(Body.Neptune, time)),
    Pluto: ecliptic(HelioVector(Body.Pluto, time)),
    Moon: ecliptic(GeoMoon(time)),
    Io: ecliptic(jovian.io),
    Europa: ecliptic(jovian.europa),
    Ganymede: ecliptic(jovian.ganymede),
    Callisto: ecliptic(jovian.callisto),
  }
}

function orbitalState(id: Exclude<Id, 'Sun'>, time: AstroTime) {
  if (isGalilean(id)) {
    const moon = galilean[id]
    return { state: jupiterMoonsAt(time)[moon.key], gm: (jupiterGm + moon.gm) * gmConversion }
  }
  if (id === 'Moon') {
    return { state: GeoMoonState(time), gm: earthMoonGm }
  }
  return { state: HelioState(Body[id], time), gm: solarGm + MassProduct(Body[id]) }
}

function cross([ax, ay, az]: Point, [bx, by, bz]: Point): Point {
  return [ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx]
}

function dot([ax, ay, az]: Point, [bx, by, bz]: Point): number {
  return ax * bx + ay * by + az * bz
}

function multiply([x, y, z]: Point, factor: number): Point {
  return [x * factor, y * factor, z * factor]
}

const segments = 128
const directions = Array.from({ length: segments - 1 }, (_, index) => {
  const angle = ((index + 1) * 2 * Math.PI) / segments
  return [Math.cos(angle), Math.sin(angle)] as const
})

/** Closed osculating ellipse, focused on the parent and passing through the body. */
export function orbit(id: Id, date: Date): Point[] {
  if (id === 'Sun') return []

  const { state, gm } = orbitalState(id, new AstroTime(date))
  const { x, y, z, vx, vy, vz } = RotateState(equatorialToEcliptic, state)
  const position: Point = [x, y, z]
  const velocity: Point = [vx, vy, vz]
  const angularMomentum = cross(position, velocity)
  const radial = multiply(position, 1 / Math.hypot(...position))
  const normal = multiply(angularMomentum, 1 / Math.hypot(...angularMomentum))
  const tangent = cross(normal, radial)
  const semilatusRectum = dot(angularMomentum, angularMomentum) / gm

  // The radius along any unit direction u in the orbital plane is p / (1 + e·u).
  const velocityTerm = multiply(cross(velocity, angularMomentum), 1 / gm)
  const radialEccentricity = dot(velocityTerm, radial) - 1
  const tangentEccentricity = dot(velocityTerm, tangent)

  const points: Point[] = [position]
  for (const [cos, sin] of directions) {
    const radius = semilatusRectum / (1 + radialEccentricity * cos + tangentEccentricity * sin)
    points.push([
      radius * (radial[0] * cos + tangent[0] * sin),
      radius * (radial[1] * cos + tangent[1] * sin),
      radius * (radial[2] * cos + tangent[2] * sin),
    ])
  }
  points.push([...position])
  return points
}

function galileanSpin(id: GalileanId, days: number) {
  const { angle, rate, terms } = galilean[id]
  let degrees = angle + rate * days
  const centuries = days / 36525
  for (const [term, amplitude] of terms) {
    const [phase, frequency] = jupiterAngles[term]
    degrees += amplitude * Math.sin((phase + frequency * centuries) * radiansPerDegree)
  }
  return degrees
}

/** Angle of the prime meridian, in radians between 0 and 2π. */
export function spin(id: Id, date: Date): number {
  const degrees = isGalilean(id)
    ? galileanSpin(id, new AstroTime(date).tt)
    : RotationAxis(Body[id], date).spin
  return (((degrees % 360) + 360) % 360) * radiansPerDegree
}

// Times of greatest eclipse and transit from NASA, rounded to the nearest UTC minute.
// https://eclipse.gsfc.nasa.gov/OH/OH1999.html
// https://eclipse.gsfc.nasa.gov/SEbeselm/SEbeselm2001/SE2024Apr08Tbeselm.html
// https://eclipse.gsfc.nasa.gov/OH/OH2025.html
// https://eclipse.gsfc.nasa.gov/OH/OH2026.html
// https://eclipse.gsfc.nasa.gov/OH/OH2027.html
// https://eclipse.gsfc.nasa.gov/OH/OH2029.html
// https://eclipse.gsfc.nasa.gov/transit/catalog/MercuryCatalog.html
// https://www.timeanddate.com/astronomy/planets/great-conjunction
export const events: {
  name: string
  time: number
  kind: 'solar' | 'lunar' | 'conjunction' | 'transit'
  description: string
}[] = [
  {
    name: 'Eclipse total de Sol',
    time: Date.parse('1999-08-11T11:03:00Z'),
    kind: 'solar',
    description: 'La Luna tapó todo el Sol durante unos minutos en una franja que cruzó Europa y Asia.',
  },
  {
    name: 'Tránsito de Mercurio',
    time: Date.parse('2019-11-11T15:20:00Z'),
    kind: 'transit',
    description: 'Desde la Tierra, Mercurio se vio como un puntito oscuro que cruzaba por delante del Sol.',
  },
  {
    name: 'Gran conjunción de Júpiter y Saturno',
    time: Date.parse('2020-12-21T18:20:00Z'),
    kind: 'conjunction',
    description:
      'Los dos planetas parecían casi pegados en el cielo, aunque en el espacio seguían muy lejos uno del otro.',
  },
  {
    name: 'Eclipse total de Sol',
    time: Date.parse('2024-04-08T18:17:00Z'),
    kind: 'solar',
    description:
      'La sombra de la Luna cruzó México, Estados Unidos y Canadá. El cielo se oscureció en pleno día.',
  },
  {
    name: 'Eclipse total de Luna',
    time: Date.parse('2025-03-14T06:59:00Z'),
    kind: 'lunar',
    description: 'La Luna pasó por la sombra de la Tierra y se puso rojiza.',
  },
  {
    name: 'Eclipse anular de Sol',
    time: Date.parse('2026-02-17T12:12:00Z'),
    kind: 'solar',
    description: 'Desde parte de la Antártida se vio un anillo de Sol alrededor de la Luna.',
  },
  {
    name: 'Eclipse total de Luna',
    time: Date.parse('2026-03-03T11:34:00Z'),
    kind: 'lunar',
    description:
      'La sombra de la Tierra cubrió toda la Luna. Parte de la luz del Sol atravesó el aire de la Tierra y le dio un color rojizo.',
  },
  {
    name: 'Eclipse total de Sol',
    time: Date.parse('2026-08-12T17:46:00Z'),
    kind: 'solar',
    description: 'La Luna tapó todo el Sol en una franja que pasó por Groenlandia, Islandia y España.',
  },
  {
    name: 'Eclipse parcial de Luna',
    time: Date.parse('2026-08-28T04:13:00Z'),
    kind: 'lunar',
    description:
      'Casi toda la Luna se metió en la parte más oscura de la sombra de la Tierra. Un borde siguió brillando.',
  },
  {
    name: 'Eclipse anular de Sol',
    time: Date.parse('2027-02-06T16:00:00Z'),
    kind: 'solar',
    description:
      'Quedará un anillo brillante alrededor de la Luna en una franja del sur de Sudamérica y el oeste de África.',
  },
  {
    name: 'Eclipse penumbral de Luna',
    time: Date.parse('2027-02-20T23:13:00Z'),
    kind: 'lunar',
    description:
      'La Luna pasará por la parte más clara de la sombra de la Tierra y su brillo bajará un poco.',
  },
  {
    name: 'Eclipse penumbral de Luna',
    time: Date.parse('2027-07-18T16:03:00Z'),
    kind: 'lunar',
    description:
      'La sombra de la Tierra apenas rozará la Luna. El cambio de brillo será demasiado pequeño para verlo a simple vista.',
  },
  {
    name: 'Eclipse total de Sol',
    time: Date.parse('2027-08-02T10:07:00Z'),
    kind: 'solar',
    description:
      'La Luna tapará todo el Sol en una franja que cruza el sur de España y el norte de África. En Egipto durará más de seis minutos.',
  },
  {
    name: 'Eclipse penumbral de Luna',
    time: Date.parse('2027-08-17T07:14:00Z'),
    kind: 'lunar',
    description:
      'Un lado de la Luna perderá un poco de brillo al entrar en la parte más clara de la sombra de la Tierra.',
  },
  {
    name: 'Eclipse total de Luna',
    time: Date.parse('2029-06-26T03:22:00Z'),
    kind: 'lunar',
    description:
      'La Luna estará por completo dentro de la sombra más oscura de la Tierra durante más de una hora y media.',
  },
  {
    name: 'Tránsito de Mercurio',
    time: Date.parse('2032-11-13T08:54:00Z'),
    kind: 'transit',
    description: 'Mercurio volverá a parecer un puntito oscuro que cruza el disco del Sol.',
  },
]
