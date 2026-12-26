import {
  degreesLat,
  degreesLong,
  eciToGeodetic,
  gstime,
  json2satrec,
  propagate,
  twoline2satrec,
} from 'satellite.js'
import type { OMMJsonObject, SatRec } from 'satellite.js'

export type IssFix = {
  lat: number
  lon: number
  altitude: number
  speed: number
  epoch: number | null
  mode: 'estimate' | 'demo'
  source: string
}

export const ISS_LAUNCH_MS = Date.parse('1998-11-20T06:40:00Z')

const hour = 3_600_000
const day = 24 * hour
const maxBacktrack = day
const maxForecast = 3 * day
const refreshAge = 36 * hour
const updateInterval = 4 * hour
const primaryMinInterval = 2 * hour
const fallbackInterval = 15 * 60_000
const cacheKey = 'orbita.iss.v1'
const celesTrakUrl = 'https://celestrak.org/NORAD/elements/gp.php?CATNR=25544&FORMAT=JSON'
const whereTheIssUrl = 'https://api.wheretheiss.at/v1/satellites/25544/tles'
const demoSource = 'Órbita demostrativa'
const demoRadius = 6798.137 // km
const demoSpeed = Math.sqrt(398600.4418 / demoRadius) // km/s
const demoPeriod = ((2 * Math.PI * demoRadius) / demoSpeed) * 1000
const demoInclination = (51.64 * Math.PI) / 180

type Source = 'CelesTrak' | 'Where the ISS at?'
type Elements = { source: Source; payload: unknown }
type Orbit = { elements: Elements; epoch: number; satrec: SatRec }

// GP elements downloaded from celesTrakUrl on 2026-12-26. The same epoch limits
// apply to this snapshot and to every record received from the network.
const bundledOrbit = readOrbit({
  source: 'CelesTrak',
  payload: {
    OBJECT_NAME: 'ISS (ZARYA)',
    OBJECT_ID: '1998-067A',
    EPOCH: '2026-12-25T16:51:43.133184',
    MEAN_MOTION: 15.4999616,
    ECCENTRICITY: 0.00066468,
    INCLINATION: 51.6324,
    RA_OF_ASC_NODE: 72.1812,
    ARG_OF_PERICENTER: 167.1757,
    MEAN_ANOMALY: 192.9402,
    EPHEMERIS_TYPE: 0,
    CLASSIFICATION_TYPE: 'U',
    NORAD_CAT_ID: 25544,
    ELEMENT_SET_NO: 999,
    REV_AT_EPOCH: 60144,
    BSTAR: 0.00011918023,
    MEAN_MOTION_DOT: 6.352e-5,
    MEAN_MOTION_DDOT: 0,
  },
})

const cached = readCache()
let downloadedOrbit = cached?.elements ? readOrbit(cached.elements) : undefined
let primaryCheckedAt = cached?.primaryCheckedAt ?? -Infinity
let primaryInterval = cached?.primaryInterval ?? primaryMinInterval
let lastRefreshAt = cached?.lastRefreshAt ?? -Infinity
let nextRefreshInterval =
  downloadedOrbit && appliesAt(downloadedOrbit, Date.now())
    ? (cached?.nextRefreshInterval ?? fallbackInterval)
    : fallbackInterval
let pendingRefresh: Promise<void> | undefined

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object'
}

function ommEpoch(value: unknown): number {
  if (typeof value !== 'string') return NaN
  const match = /^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2})(?:\.(\d{1,6}))?Z?$/.exec(value)
  if (!match) return NaN
  const iso = `${match[1]}.${(match[2] ?? '').padEnd(3, '0').slice(0, 3)}Z`
  const date = new Date(iso)
  return Number.isFinite(date.getTime()) && date.toISOString() === iso ? date.getTime() : NaN
}

function tleChecksum(line: string): boolean {
  if (line.length !== 69 || !/^[0-9]$/.test(line[68])) return false
  const sum = Array.from(line.slice(0, 68)).reduce(
    (count, char) => count + (char === '-' ? 1 : Number(char) || 0),
    0,
  )
  return sum % 10 === Number(line[68])
}

function readOrbit(elements: Elements): Orbit | undefined {
  const { source, payload } = elements
  if (!isRecord(payload)) return

  let epoch: number
  let satrec: SatRec
  if (source === 'CelesTrak') {
    epoch = ommEpoch(payload.EPOCH)
    if (!Number.isFinite(epoch) || payload.NORAD_CAT_ID !== 25544) return
    const fields = [
      'MEAN_MOTION',
      'ECCENTRICITY',
      'INCLINATION',
      'RA_OF_ASC_NODE',
      'ARG_OF_PERICENTER',
      'MEAN_ANOMALY',
      'BSTAR',
      'MEAN_MOTION_DOT',
      'MEAN_MOTION_DDOT',
    ]
    if (!fields.every((key) => typeof payload[key] === 'number' && Number.isFinite(payload[key]))) return
    if (
      (payload.MEAN_ELEMENT_THEORY ?? 'SGP4') !== 'SGP4' ||
      (payload.TIME_SYSTEM ?? 'UTC') !== 'UTC' ||
      (payload.REF_FRAME ?? 'TEME') !== 'TEME' ||
      (payload.EPHEMERIS_TYPE ?? 0) !== 0
    )
      return
    satrec = json2satrec({ ...payload, EPOCH: new Date(epoch).toISOString() } as OMMJsonObject)
  } else {
    const { line1, line2 } = payload
    if (
      typeof line1 !== 'string' ||
      typeof line2 !== 'string' ||
      !line1.startsWith('1 25544U ') ||
      !line2.startsWith('2 25544 ') ||
      !tleChecksum(line1) ||
      !tleChecksum(line2)
    )
      return
    const epochField = line1.slice(18, 32)
    if (!/^\d{5}\.\d{8}$/.test(epochField)) return
    const shortYear = Number(epochField.slice(0, 2))
    const year = shortYear < 57 ? 2000 + shortYear : 1900 + shortYear
    const yearStart = Date.UTC(year, 0, 1)
    const dayOfYear = Number(epochField.slice(2))
    epoch = Math.round(yearStart + (dayOfYear - 1) * day)
    if (dayOfYear < 1 || epoch >= Date.UTC(year + 1, 0, 1)) return
    satrec = twoline2satrec(line1, line2)
  }
  if (epoch < ISS_LAUNCH_MS || satrec.error !== 0) return
  const orbit = { elements, epoch, satrec }
  return estimate(orbit, new Date(epoch)) ? orbit : undefined
}

function appliesAt(orbit: Orbit, ms: number): boolean {
  return ms >= orbit.epoch - maxBacktrack && ms <= orbit.epoch + maxForecast
}

function estimate(orbit: Orbit, time: Date): IssFix | undefined {
  const state = propagate(orbit.satrec, time)
  if (!state) return
  const { latitude, longitude, height } = eciToGeodetic(state.position, gstime(time))
  const speed = 3600 * Math.hypot(state.velocity.x, state.velocity.y, state.velocity.z)
  if (
    ![latitude, longitude, height, speed].every(Number.isFinite) ||
    Math.abs(latitude) > Math.PI / 2 ||
    Math.abs(longitude) > Math.PI ||
    height < 150 ||
    height > 700 ||
    speed < 25_000 ||
    speed > 30_000
  )
    return
  return {
    lat: degreesLat(latitude),
    lon: degreesLong(longitude),
    altitude: height,
    speed,
    epoch: orbit.epoch,
    mode: 'estimate',
    source: orbit.elements.source,
  }
}

export function locateISS(ms: number): IssFix {
  const time = new Date(ms)
  if (!Number.isFinite(time.getTime()) || ms < ISS_LAUNCH_MS) {
    return {
      lat: NaN,
      lon: NaN,
      altitude: NaN,
      speed: NaN,
      epoch: null,
      mode: 'demo',
      source: 'Sin órbita',
    }
  }

  const cachedOrbit = downloadedOrbit && appliesAt(downloadedOrbit, ms) ? downloadedOrbit : undefined
  const offlineOrbit = bundledOrbit && appliesAt(bundledOrbit, ms) ? bundledOrbit : undefined
  const preferOffline =
    offlineOrbit && cachedOrbit && Math.abs(ms - offlineOrbit.epoch) < Math.abs(ms - cachedOrbit.epoch)
  const primary = preferOffline ? offlineOrbit : cachedOrbit
  const secondary = preferOffline ? cachedOrbit : offlineOrbit
  const fix = (primary && estimate(primary, time)) ?? (secondary && estimate(secondary, time))
  if (fix) return fix

  const phase = (((ms - ISS_LAUNCH_MS) % demoPeriod) / demoPeriod) * 2 * Math.PI
  const transverse = demoRadius * Math.sin(phase)
  const { latitude, longitude, height } = eciToGeodetic(
    {
      x: demoRadius * Math.cos(phase),
      y: transverse * Math.cos(demoInclination),
      z: transverse * Math.sin(demoInclination),
    },
    gstime(time),
  )
  return {
    lat: degreesLat(latitude),
    lon: degreesLong(longitude),
    altitude: height,
    speed: demoSpeed * 3600,
    epoch: null,
    mode: 'demo',
    source: demoSource,
  }
}

function readCache() {
  try {
    const data = JSON.parse(localStorage.getItem(cacheKey) ?? 'null') as unknown
    if (!isRecord(data)) return
    const elements =
      isRecord(data.elements) &&
      (data.elements.source === 'CelesTrak' || data.elements.source === 'Where the ISS at?')
        ? ({ source: data.elements.source, payload: data.elements.payload } as Elements)
        : undefined
    return {
      elements,
      primaryCheckedAt: typeof data.primaryCheckedAt === 'number' ? data.primaryCheckedAt : undefined,
      primaryInterval: data.primaryInterval === day ? day : primaryMinInterval,
      lastRefreshAt: typeof data.lastRefreshAt === 'number' ? data.lastRefreshAt : undefined,
      nextRefreshInterval: data.nextRefreshInterval === updateInterval ? updateInterval : fallbackInterval,
    }
  } catch {
    // Storage can be unavailable in the browser, including private contexts.
  }
}

function saveCache(): void {
  try {
    localStorage.setItem(
      cacheKey,
      JSON.stringify({
        elements: downloadedOrbit?.elements,
        primaryCheckedAt,
        primaryInterval,
        lastRefreshAt,
        nextRefreshInterval,
      }),
    )
  } catch {
    // In-memory elements are still available for the open page.
  }
}

async function fetchOrbit(url: string, source: Source): Promise<Orbit | undefined> {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 5_000)
  try {
    const response = await fetch(url, { credentials: 'omit', cache: 'no-store', signal: controller.signal })
    if (!response.ok) {
      if (source === 'CelesTrak' && (response.status === 403 || response.status === 404))
        primaryInterval = day
      return
    }
    const body: unknown = await response.json()
    const payload: unknown = source === 'CelesTrak' && Array.isArray(body) ? body[0] : body
    return readOrbit({ source, payload })
  } catch {
    // A blocked, offline, malformed or timed-out feed leaves the existing elements intact.
  } finally {
    clearTimeout(timeout)
  }
}

async function updateOrbit(): Promise<void> {
  const now = Date.now()
  let primary: Orbit | undefined
  if (now < primaryCheckedAt || now - primaryCheckedAt >= primaryInterval) {
    primaryCheckedAt = now
    primaryInterval = primaryMinInterval // GP updates at most every two hours.
    saveCache()
    primary = await fetchOrbit(celesTrakUrl, 'CelesTrak')
  }
  const fallback =
    !primary || !appliesAt(primary, now) || now - primary.epoch > refreshAge
      ? await fetchOrbit(whereTheIssUrl, 'Where the ISS at?')
      : undefined

  let receivedUsableOrbit = false
  for (const orbit of [primary, fallback]) {
    if (!orbit || !appliesAt(orbit, now)) continue
    const sameEpochPreferredSource =
      downloadedOrbit?.epoch === orbit.epoch && orbit.elements.source === 'CelesTrak'
    if (
      !downloadedOrbit ||
      !appliesAt(downloadedOrbit, now) ||
      orbit.epoch > downloadedOrbit.epoch ||
      sameEpochPreferredSource
    ) {
      downloadedOrbit = orbit
    }
    if (now - orbit.epoch <= refreshAge) receivedUsableOrbit = true
  }
  // Invalidate even a paused frame when newer elements arrive.
  lastFix = undefined
  track = []
  lastRefreshAt = Date.now()
  nextRefreshInterval = receivedUsableOrbit ? updateInterval : fallbackInterval
  saveCache()
}

export function refreshISS(reconnected = false): Promise<void> {
  if (pendingRefresh) return pendingRefresh
  const elapsed = Date.now() - lastRefreshAt
  const retryBackup = reconnected && nextRefreshInterval === fallbackInterval
  if (!retryBackup && elapsed >= 0 && elapsed < nextRefreshInterval) return Promise.resolve()
  pendingRefresh = updateOrbit().finally(() => {
    pendingRefresh = undefined
  })
  return pendingRefresh
}

// A single snapshot feeds the map, the globe and the readout. Reuse the
// samples between frames, including when a simulated year passes in a second.
export type TrackSample = { fix: IssFix; time: number }
let lastFix: TrackSample | undefined
let track: TrackSample[] = []
let trackEpoch: number | null = null
let trackTime = Infinity
let trackPaint = -Infinity
export function stationFrame(time: number) {
  if (lastFix?.time !== time) lastFix = { time, fix: locateISS(time) }
  const fix = lastFix.fix
  const now = performance.now()
  if (time < ISS_LAUNCH_MS) {
    if (track.length) track = []
  } else if (
    !track.length ||
    trackEpoch !== fix.epoch ||
    (Math.abs(time - trackTime) > 15000 && now - trackPaint > 90)
  ) {
    trackEpoch = fix.epoch
    trackTime = time
    trackPaint = now
    track = []
    for (let i = -47; i <= 47; i++) {
      const when = time + i * 60000
      if (when < ISS_LAUNCH_MS) continue
      const sample = i === 0 ? fix : locateISS(when)
      if (sample.mode === fix.mode) track.push({ time: when, fix: sample })
    }
  }
  return { fix, track }
}
