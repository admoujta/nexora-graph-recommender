import type { CartLine } from './types'

const productId = /^(P[0-9]{4,10}|SP[0-9a-f]{12})$/

export function favoriteIds(stored: string) {
  return [...new Set(stored.split(',').filter((id) => productId.test(id)))]
}

export function toggleFavorite(ids: string[], id: string) {
  if (!productId.test(id)) return ids
  return ids.includes(id) ? ids.filter((value) => value !== id) : [id, ...ids]
}

export function cartLines(stored: string): CartLine[] {
  const entries: unknown = JSON.parse(stored)
  if (!Array.isArray(entries)) return []
  const lines = new Map<string, CartLine>()
  for (const line of entries) {
    if (typeof line?.product_id !== 'string' || !productId.test(line.product_id) ||
      !Number.isInteger(line.quantity) || line.quantity < 1 || line.quantity > 99) continue
    lines.set(line.product_id, { product_id: line.product_id, quantity: line.quantity })
    if (lines.size === 20) break
  }
  return [...lines.values()]
}
