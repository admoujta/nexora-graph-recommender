import { test } from 'node:test'
import assert from 'node:assert/strict'
import { cartLines, favoriteIds, toggleFavorite } from '../src/store/selections.ts'
import { parseAlgorithm } from '../src/lib/algorithms.ts'

test('restores valid unique favorite IDs in saved order', () => {
  assert.deepEqual(favoriteIds('bad,P0002,P0002,SP0123456789ab,P1,P0001'), ['P0002', 'SP0123456789ab', 'P0001'])
})

test('saving is reversible and preserves earlier choices', () => {
  const initial = ['P0003']
  const saved = toggleFavorite(initial, 'P0001')
  assert.deepEqual(saved, ['P0001', 'P0003'])
  assert.deepEqual(toggleFavorite(saved, 'P0001'), initial)
})

test('restores only valid whole quantities and one line per SKU', () => {
  const stored = [0, 0.5, -2, 100, 1, 2].map((quantity) => ({ product_id: 'P0001', quantity }))
  assert.deepEqual(cartLines(JSON.stringify([null, {}, ...stored])), [{ product_id: 'P0001', quantity: 2 }])
  assert.deepEqual(cartLines('{}'), [])
})

test('cart restoration respects the checkout line limit', () => {
  const stored = Array.from({ length: 21 }, (_, n) => ({ product_id: 'P' + (1000 + n), quantity: 1 }))
  assert.deepEqual(cartLines(JSON.stringify(stored)), stored.slice(0, 20))
})

test('recommendation links accept the three published strategies and default to Jaccard', () => {
  for (const name of ['cosine', 'hybrid', 'jaccard']) assert.equal(parseAlgorithm(name), name)
  assert.equal(parseAlgorithm(null), 'jaccard')
  assert.equal(parseAlgorithm('unknown'), 'jaccard')
})
