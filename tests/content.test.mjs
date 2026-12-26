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

test('switching languages preserves answers, order and the three ISS questions', () => {
  assert.equal(missions.length, 14)
  assert.equal(missions.length, englishMissions.length)
  assert.deepEqual(
    missions.filter((m) => m.topic === 'ISS').map((m) => m.answer),
    ['ISS', 'Earth', 'Sun'],
  )
  for (const [index, m] of missions.entries()) {
    const en = englishMissions[index]
    assert.equal(new Set(m.options).size, 3)
    assert.ok(m.options.every((id) => id in info))
    assert.ok(m.options.includes(m.answer))
    assert.equal(en.topic, m.topic)
    assert.deepEqual(en.options, m.options)
    assert.equal(en.answer, m.answer)
    assert.notEqual(en.question, m.question)
    assert.notEqual(en.explanation, m.explanation)
  }
})
