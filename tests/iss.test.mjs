import assert from 'node:assert/strict'
import test from 'node:test'
import { ISS_LAUNCH_MS, locateISS } from '../src/iss.ts'

const hour = 3_600_000
const epoch = Date.parse('2026-12-25T16:51:43.133Z')
const tle = {
  tle_timestamp: 1798217503,
  line1: '1 25544U 98067A   26359.70258256  .00006352  00000+0  11918-3 0  9998',
  line2: '2 25544  51.6324  72.1812 0006646 167.1757 192.9402 15.49996160601442',
}

function installStorage(t) {
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  const values = new Map()
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (key) => values.get(key) ?? null,
      setItem: (key, value) => values.set(key, value),
    },
  })
  t.after(() => {
    if (descriptor) Object.defineProperty(globalThis, 'localStorage', descriptor)
    else delete globalThis.localStorage
  })
  return values
}

test('bundled CelesTrak elements propagate to bounded, moving geodetic coordinates', () => {
  const time = Date.parse('2026-12-26T15:10:15Z')
  const point = locateISS(time)
  assert.equal(point.mode, 'estimate')
  assert.equal(point.source, 'CelesTrak')
  assert.equal(point.epoch, epoch)
  assert.ok(Math.abs(point.lat - 22.893) < 0.01)
  assert.ok(Math.abs(point.lon + 94.538) < 0.01)
  assert.ok(point.altitude > 410 && point.altitude < 420)
  assert.ok(point.speed > 27_500 && point.speed < 27_700)
  assert.ok(Math.abs(locateISS(time + 60_000).lon - point.lon) > 1)
})

test('orbital estimates have a hard epoch limit and the demo starts at launch', () => {
  assert.equal(locateISS(epoch - 24 * hour).mode, 'estimate')
  assert.equal(locateISS(epoch - 24 * hour - 1).mode, 'demo')
  assert.equal(locateISS(epoch + 72 * hour).mode, 'estimate')
  assert.equal(locateISS(epoch + 72 * hour + 1).mode, 'demo')
  assert.ok(Number.isNaN(locateISS(ISS_LAUNCH_MS - 1).lat))
  const point = locateISS(ISS_LAUNCH_MS)
  assert.equal(point.mode, 'demo')
  assert.equal(point.epoch, null)
  assert.ok(point.altitude > 400 && point.altitude < 450)
  const next = locateISS(ISS_LAUNCH_MS + 23 * 60_000)
  assert.ok(next.lat > 50 && next.lat < 52)
  assert.ok(next.lon >= -180 && next.lon <= 180)
})

test('refresh deduplicates requests, falls back to a real TLE and restores it from cache', async (t) => {
  installStorage(t)
  t.mock.method(Date, 'now', () => epoch + 18 * hour)
  const requests = []
  t.mock.method(globalThis, 'fetch', async (url) => {
    requests.push(url)
    if (url.includes('celestrak')) return new Response('Unavailable', { status: 503 })
    return Response.json(tle)
  })
  const iss = await import('../src/iss.ts?fallback')
  const refresh = iss.refreshISS()
  assert.equal(iss.refreshISS(), refresh)
  await refresh

  assert.equal(requests.length, 2)
  assert.match(requests[0], /celestrak\.org.*CATNR=25544/)
  assert.match(requests[1], /wheretheiss\.at.*25544\/tles/)
  const fix = iss.locateISS(Date.now())
  assert.equal(fix.source, 'Where the ISS at?')
  assert.equal(fix.epoch, epoch)
  const reference = locateISS(Date.now())
  assert.ok(Math.abs(fix.lat - reference.lat) < 0.001)
  assert.ok(Math.abs(fix.lon - reference.lon) < 0.001)

  const reloaded = await import('../src/iss.ts?reloaded')
  assert.deepEqual(reloaded.locateISS(Date.now()), fix)
  await reloaded.refreshISS()
  assert.equal(requests.length, 2)
})

test('stale or invalid feeds cannot take effect and the backup can retry sooner', async (t) => {
  const values = installStorage(t)
  let now = epoch + 73 * hour
  t.mock.method(Date, 'now', () => now)
  const requests = []
  t.mock.method(globalThis, 'fetch', async (url) => {
    requests.push(url)
    if (url.includes('celestrak')) {
      return Response.json([{ NORAD_CAT_ID: 25544, EPOCH: '2026-12-32T01:00:00' }])
    }
    return Response.json(tle)
  })
  const iss = await import('../src/iss.ts?stale')
  await iss.refreshISS()
  assert.equal(iss.locateISS(now).mode, 'demo')
  assert.equal(iss.locateISS(now).epoch, null)
  assert.equal(requests.length, 2)
  assert.equal(JSON.parse([...values.values()][0]).elements, undefined)

  const reloaded = await import('../src/iss.ts?retry')
  await reloaded.refreshISS()
  assert.equal(requests.length, 2)
  now += 15 * 60_000
  await reloaded.refreshISS()
  assert.equal(requests.length, 3)
  assert.match(requests[2], /wheretheiss\.at/)
  now += 2 * hour
  await reloaded.refreshISS()
  assert.equal(requests.length, 5)
  assert.match(requests[3], /celestrak\.org/)
})

test('returning online refreshes a paused demo without repeating the primary request', async (t) => {
  installStorage(t)
  const now = epoch + 4 * 24 * hour
  t.mock.method(Date, 'now', () => now)
  const iss = await import('../src/iss.ts?reconnect')
  const requests = []
  const fresh = '1 25544U 98067A   26363.70258256  .00006352  00000+0  11918-3 0  9993'
  t.mock.method(globalThis, 'fetch', async (url) => {
    requests.push(url)
    return requests.length <= 2
      ? new Response(null, { status: 503 })
      : Response.json({ ...tle, line1: fresh })
  })
  await iss.refreshISS()
  assert.equal(iss.stationFrame(now).fix.mode, 'demo')
  await iss.refreshISS(true)
  assert.equal(requests.length, 3)
  assert.match(requests[2], /wheretheiss/)
  assert.equal(iss.stationFrame(now).fix.mode, 'estimate')
})

test('orbit samples respect launch, validity and time direction', async () => {
  const { stationFrame } = await import('../src/iss.ts?frame')
  assert.deepEqual(stationFrame(ISS_LAUNCH_MS - 1).track, [])
  const frame = stationFrame(epoch + 72 * hour)
  assert.ok(frame.track.length > 2)
  assert.ok(
    frame.track.every((sample) => sample.time <= epoch + 72 * hour && sample.fix.mode === 'estimate'),
  )
  assert.equal(frame.track.at(-1).time, epoch + 72 * hour)
  assert.equal(stationFrame(epoch + 72 * hour + 1).fix.mode, 'demo')
  assert.deepEqual(stationFrame(ISS_LAUNCH_MS - 1).track, [])
})
