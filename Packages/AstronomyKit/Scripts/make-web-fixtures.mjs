import { writeFileSync } from 'node:fs'
import { Body, Equator, Horizon, Observer } from 'astronomy-engine'
import { moons, orbit, planets, positions, spin } from '../../../src/astro.ts'

const ids = ['Sun', ...planets, ...moons]
const orbitSamples = [0, 1, 16, 32, 63, 64, 96, 127, 128]
const snapshots = [
  ['1900-01-01T00:00:00.027Z', -33.4489, -70.6693],
  ['2000-01-01T12:00:00.000Z', 51.4779, 0],
  ['2026-08-12T17:46:00.000Z', 43.3623, -8.4115],
  ['2100-12-31T23:59:59.999Z', 35.6762, 139.6503],
].map(([timestamp, latitude, longitude]) => {
  const date = new Date(timestamp)
  const observer = new Observer(latitude, longitude, 0)
  const skyDirections = ids
    .filter((id) => id !== 'Earth' && id in Body)
    .map((id) => {
      const { ra, dec } = Equator(Body[id], date, observer, true, true)
      const { azimuth, altitude } = Horizon(date, observer, ra, dec, 'normal')
      return [id, [azimuth, altitude]]
    })

  return {
    epochMilliseconds: date.getTime(),
    latitude,
    longitude,
    positions: positions(date),
    spins: Object.fromEntries(ids.map((id) => [id, spin(id, date)])),
    orbits: Object.fromEntries(
      ids.slice(1).map((id) => {
        const path = orbit(id, date)
        return [id, orbitSamples.map((index) => path[index])]
      }),
    ),
    sky: Object.fromEntries(skyDirections),
  }
})

const output = new URL('../Tests/AstronomyKitTests/Fixtures/web-astronomy.json', import.meta.url)
const document = `{"orbitSamples":${JSON.stringify(orbitSamples)},"snapshots":[\n${snapshots.map((snapshot) => JSON.stringify(snapshot)).join(',\n')}\n]}\n`
writeFileSync(output, document)
