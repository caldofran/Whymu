import assert from 'node:assert/strict'
import test from 'node:test'
import {
  AngleBetween,
  Body,
  GeoMoon,
  GeoVector,
  HelioVector,
  JupiterMoons,
  RotateVector,
  Rotation_EQJ_ECL,
  SearchGlobalSolarEclipse,
  SearchLunarEclipse,
  SearchTransit,
  Vector,
} from 'astronomy-engine'
import { events, moons, orbit, parent, planets, positions, spin } from '../src/astro.ts'

const j2000 = new Date('2000-01-01T12:00:00Z')
const dayMs = 86_400_000
const turn = 2 * Math.PI
const separation = (a, b) => Math.hypot(...a.map((value, index) => value - b[index]))

function closePoint(point, expected, tolerance = 1e-12) {
  assert.ok(separation(point, expected) < tolerance, `${point} away from ${expected}`)
}

test('body order and parent relationships include all five moons and Pluto', () => {
  assert.deepEqual(planets, [
    'Mercury',
    'Venus',
    'Earth',
    'Mars',
    'Jupiter',
    'Saturn',
    'Uranus',
    'Neptune',
    'Pluto',
  ])
  assert.deepEqual(moons, ['Moon', 'Io', 'Europa', 'Ganymede', 'Callisto'])
  assert.equal(parent.Sun, undefined)
  for (const id of planets) assert.equal(parent[id], 'Sun')
  assert.equal(parent.Moon, 'Earth')
  for (const id of moons.slice(1)) assert.equal(parent[id], 'Jupiter')
})

test('positions use fixed J2000 ecliptic axes and the correct origins in AU', () => {
  const date = new Date('2027-08-02T10:07:00Z')
  const points = positions(date)
  const rotation = Rotation_EQJ_ECL()
  const moonsAtDate = JupiterMoons(date)

  const expected = (source) => {
    const vector = new Vector(source.x, source.y, source.z, source.t)
    const { x, y, z } = RotateVector(rotation, vector)
    return [x, y, z]
  }

  assert.deepEqual(points.Sun, [0, 0, 0])
  for (const id of planets) closePoint(points[id], expected(HelioVector(Body[id], date)))
  closePoint(points.Moon, expected(GeoMoon(date)))
  for (const id of moons.slice(1)) closePoint(points[id], expected(moonsAtDate[id.toLowerCase()]))
  assert.ok(Math.abs(points.Earth[2]) < 0.001)
  assert.ok(Math.hypot(...points.Moon) < 0.003)
  assert.ok(Math.hypot(...points.Callisto) < 0.013)
})

test('orbits close through the current positions across the entire date range', () => {
  assert.deepEqual(orbit('Sun', j2000), [])
  for (let year = 1900; year <= 2100; year += 4) {
    const date = new Date(Date.UTC(year, 8, 24))
    const points = positions(date)
    for (const id of [...planets, ...moons]) {
      const path = orbit(id, date)
      const currentDistance = Math.hypot(...points[id])
      assert.ok(path.length > 64)
      assert.deepEqual(path[0], path.at(-1))
      closePoint(path[0], points[id])
      for (const point of path) {
        const distance = Math.hypot(...point)
        assert.ok(distance > currentDistance / 2 && distance < currentDistance * 2, `${id} in ${year}`)
      }
    }
  }
})

test('Pluto has an eccentric orbit tilted relative to the ecliptic', () => {
  const path = orbit('Pluto', j2000)
  const distances = path.map((point) => Math.hypot(...point))
  assert.ok(Math.min(...distances) > 29 && Math.min(...distances) < 31)
  assert.ok(Math.max(...distances) > 48 && Math.max(...distances) < 50)
  assert.ok(path.some((point) => point[2] > 6))
  assert.ok(path.some((point) => point[2] < -6))
})

test('spin is a bounded radian angle and follows the IAU rotation conventions', () => {
  const date = new Date('1999-12-31T00:00:00Z')
  const nextHour = new Date(date.getTime() + dayMs / 24)
  for (const id of ['Sun', ...planets, ...moons]) {
    const before = spin(id, date)
    const after = spin(id, nextHour)
    const motion = Math.atan2(Math.sin(after - before), Math.cos(after - before))
    assert.ok(before >= 0 && before < turn)
    assert.ok(after >= 0 && after < turn)
    assert.equal(Math.sign(motion), ['Venus', 'Uranus'].includes(id) ? -1 : 1, id)
  }
  const nextDay = new Date(date.getTime() + dayMs)
  const ioMotionDegrees = (((spin('Io', nextDay) - spin('Io', date) + turn) % turn) * 180) / Math.PI
  assert.ok(Math.abs(ioMotionDegrees - 203.49) < 0.01)
})

test('event peaks agree with ephemerides and cover solar and lunar eclipses in 2026 and 2027', () => {
  const kindsByYear = new Map()
  let previous = -Infinity
  for (const { time, kind, name } of events) {
    assert.ok(time > previous)
    previous = time
    const year = new Date(time).getUTCFullYear()
    const kinds = kindsByYear.get(year) ?? new Set()
    kinds.add(kind)
    kindsByYear.set(year, kinds)
    const start = new Date(time - dayMs)
    const result =
      kind === 'solar'
        ? SearchGlobalSolarEclipse(start)
        : kind === 'lunar'
          ? SearchLunarEclipse(start)
          : kind === 'transit'
            ? SearchTransit(Body.Mercury, start)
            : null

    if (result) assert.ok(Math.abs(result.peak.date.getTime() - time) < 120_000, `${name} (${year})`)
  }
  for (const year of [2026, 2027]) {
    assert.ok(kindsByYear.get(year).has('solar'))
    assert.ok(kindsByYear.get(year).has('lunar'))
  }
  assert.ok(kindsByYear.get(2019).has('transit'))
  assert.ok(kindsByYear.get(2032).has('transit'))

  const conjunction = events.find((event) => event.kind === 'conjunction')
  assert.equal(new Date(conjunction.time).toISOString(), '2020-12-21T18:20:00.000Z')
  const angularSeparation = (offsetMs) => {
    const date = new Date(conjunction.time + offsetMs)
    return AngleBetween(GeoVector(Body.Jupiter, date, true), GeoVector(Body.Saturn, date, true))
  }
  const closest = angularSeparation(0)
  assert.ok(closest < 0.1)
  assert.ok(closest < angularSeparation(-dayMs / 24))
  assert.ok(closest < angularSeparation(dayMs / 24))
})
