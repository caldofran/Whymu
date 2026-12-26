import { test } from 'node:test'
import assert from 'node:assert/strict'
import { info, englishInfo, missions, englishMissions } from '../src/content.ts'

test('all 17 destinations offer equivalent cards in both languages', () => {
  assert.deepEqual(Object.keys(info).sort(), Object.keys(englishInfo).sort())
  assert.equal(Object.keys(info).length, 17)
  for (const [id, card] of Object.entries(info)) {
    const english = englishInfo[id]
    for (const key of ['name', 'type', 'intro', 'fact', 'diameter', 'period']) {
      assert.ok(card[key]?.trim() && english[key]?.trim(), id + ' needs ' + key)
    }
    assert.notEqual(card.intro, english.intro)
    assert.notEqual(card.fact, english.fact)
  }
})

test('four adventures include the original 14 missions and three separate ISS missions', () => {
  assert.equal(missions.length, 32)
  const classic = missions.filter(({ topic }) => topic === undefined || topic === 'ISS')
  assert.deepEqual(
    classic.map(({ answer }) => answer),
    [
      'Mercury',
      'Venus',
      'Mars',
      'Jupiter',
      'Saturn',
      'Uranus',
      'Neptune',
      'Pluto',
      'Io',
      'Europa',
      'Ganymede',
      'ISS',
      'Earth',
      'Sun',
    ],
  )
  assert.deepEqual(
    classic.filter(({ topic }) => topic === 'ISS').map(({ answer }) => answer),
    ['ISS', 'Earth', 'Sun'],
  )
  for (const pack of ['planets', 'moons', 'detective']) {
    assert.equal(missions.filter(({ topic }) => topic === pack).length, 6, pack)
  }
})

test('every mission has three choices and a localized question, hint and explanation', () => {
  assert.equal(englishMissions.length, missions.length)
  for (const localized of [missions, englishMissions]) {
    assert.equal(new Set(localized.map(({ question }) => question)).size, missions.length)
  }
  for (const [index, m] of missions.entries()) {
    const en = englishMissions[index]
    assert.equal(new Set(m.options).size, 3)
    assert.ok(m.options.every((id) => id in info))
    assert.ok(m.options.includes(m.answer))
    assert.equal(en.topic, m.topic)
    assert.deepEqual(en.options, m.options)
    assert.equal(en.answer, m.answer)
    for (const key of ['question', 'hint', 'explanation']) {
      assert.ok(m[key]?.trim() && en[key]?.trim(), `Mission ${index + 1} needs ${key} in both languages`)
      assert.notEqual(en[key], m[key])
    }
    assert.notEqual(m.hint, m.explanation)
    assert.notEqual(en.hint, en.explanation)
  }
})
