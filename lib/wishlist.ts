'use client'

import { useSyncExternalStore } from 'react'

const KEY = 'nabs_ng:v1:wishlist'
const EMPTY: string[] = []

let ids: string[] | null = null
let storageBound = false
const listeners = new Set<() => void>()

function emit() {
  listeners.forEach((listener) => listener())
}

function read(): string[] {
  try {
    const raw = window.localStorage.getItem(KEY)
    if (!raw) return EMPTY
    const parsed = JSON.parse(raw) as unknown
    return Array.isArray(parsed) ? (parsed as string[]) : EMPTY
  } catch {
    return EMPTY
  }
}

function write(next: string[]) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    // Favourites stay in memory when storage is unavailable.
  }
}

function getSnapshot(): string[] {
  if (typeof window === 'undefined') return EMPTY
  if (!ids) ids = read()
  return ids
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  if (!storageBound && typeof window !== 'undefined') {
    storageBound = true
    window.addEventListener('storage', (event) => {
      if (event.key === KEY) {
        ids = read()
        emit()
      }
    })
  }
  return () => {
    listeners.delete(listener)
  }
}

export function useWishlist() {
  const list = useSyncExternalStore(subscribe, getSnapshot, () => EMPTY)

  const toggle = (productId: string) => {
    const current = getSnapshot()
    const next = current.includes(productId)
      ? current.filter((id) => id !== productId)
      : [...current, productId]
    ids = next
    write(next)
    emit()
    return next.includes(productId)
  }

  return { ids: list, toggle }
}
