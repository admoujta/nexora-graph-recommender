import { favoriteIds, toggleFavorite } from './selections'
import { useSyncExternalStore } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import type { Account } from './types'

function subscribe(refresh: () => void) {
  window.addEventListener('storage', refresh)
  window.addEventListener('favorites', refresh)
  return () => {
    window.removeEventListener('storage', refresh)
    window.removeEventListener('favorites', refresh)
  }
}

// Keep guest selections separate from each signed-in account on a shared device.
export function useFavorites() {
  const cache = useQueryClient()
  const account = useSyncExternalStore(
    (refresh) => cache.getQueryCache().subscribe(refresh),
    () => cache.getQueryData<Account | null>(['/auth/me']),
  )
  const key = 'nexora-favorites-' + (account?.account_id ?? 'guest')
  const stored = useSyncExternalStore(subscribe, () => localStorage.getItem(key) ?? '')
  const ids = favoriteIds(stored)
  function toggle(id: string) {
    const next = toggleFavorite(ids, id)
    localStorage.setItem(key, next.join(','))
    window.dispatchEvent(new Event('favorites'))
  }
  return { ids, toggle }
}
