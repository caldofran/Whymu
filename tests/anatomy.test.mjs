import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { anatomy } from '../src/anatomy.ts'

const catalogFile = new URL('../Shared/Content/catalog.json', import.meta.url)

test('bilingual anatomy uses matching depth, structure and prediction IDs', () => {
  for (const language of [anatomy.es, anatomy.en]) {
    assert.deepEqual(Object.keys(language.depths), ['discover', 'explore', 'investigate'])
    assert.deepEqual(Object.keys(language.parts), ['skin', 'humerus', 'radius', 'ulna', 'biceps', 'triceps'])
    assert.deepEqual(Object.keys(language.challenge.options), ['together', 'still'])
    assert.ok(language.challenge.options[anatomy.answer])
    assert.ok(language.modelObservation.bent.includes('{angle}'))
    for (const lesson of Object.values(language.depths)) {
      assert.ok(lesson.title.trim())
      assert.ok(lesson.prompt.trim())
    }
  }
  for (const source of Object.values(anatomy.sources)) {
    assert.equal(new URL(source).protocol, 'https:')
  }
})

test('native catalog contains the shared anatomy copy', async () => {
  const catalog = JSON.parse(await readFile(catalogFile, 'utf8'))
  assert.deepEqual(catalog.anatomy, anatomy)
})
