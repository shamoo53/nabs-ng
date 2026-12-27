'use client'

import { useSyncExternalStore } from 'react'

import { defaultVariant, variantStock } from './catalog'
import type { CartItem, Product } from './types'

const CART_KEY = 'nabs_ng:v1:cart'
const MAX_QTY = 10

interface CartState {
  items: CartItem[]
  open: boolean
}

const EMPTY: CartState = { items: [], open: false }

let state: CartState | null = null
let storageBound = false
const listeners = new Set<() => void>()

function emit() {
  listeners.forEach((listener) => listener())
}

function readCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown
    return Array.isArray(parsed) ? (parsed as CartItem[]) : []
  } catch {
    return []
  }
}

function persist(items: CartItem[]) {
  try {
    window.localStorage.setItem(CART_KEY, JSON.stringify(items))
  } catch {
    // Cart simply stays in memory when storage is unavailable.
  }
}

export function getCartSnapshot(): CartState {
  if (typeof window === 'undefined') return EMPTY
  if (!state) state = { items: readCart(), open: false }
  return state
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  if (!storageBound && typeof window !== 'undefined') {
    storageBound = true
    window.addEventListener('storage', (event) => {
      if (event.key === CART_KEY && state) {
        state = { ...state, items: readCart() }
        emit()
      }
    })
  }
  return () => {
    listeners.delete(listener)
  }
}

export function useCart(): CartState {
  return useSyncExternalStore(subscribe, getCartSnapshot, () => EMPTY)
}

function setItems(items: CartItem[], extra?: Partial<CartState>) {
  const current = getCartSnapshot()
  state = { ...current, items, ...extra }
  persist(items)
  emit()
}

export function cartLineKey(productId: string, size: string, color: string) {
  return `${productId}::${size}::${color}`
}

export function addToCart(
  product: Product,
  options: { size: string; color: string; qty?: number },
): { ok: true } | { ok: false; error: string } {
  const qty = Math.max(1, Math.min(MAX_QTY, Math.floor(options.qty ?? 1)))
  const available = variantStock(product, options.color, options.size)
  if (available < 1) {
    return {
      ok: false,
      error: `${product.name} in ${options.color}, size ${options.size} is out of stock right now.`,
    }
  }

  const current = getCartSnapshot()
  const key = cartLineKey(product.id, options.size, options.color)
  const existing = current.items.find((item) => item.key === key)

  if (existing) {
    const nextQty = Math.min(MAX_QTY, available, existing.qty + qty)
    if (nextQty === existing.qty) {
      return {
        ok: false,
        error:
          existing.qty >= available
            ? `Only ${available} of ${product.name} in ${options.color}, size ${options.size} left, and they are already in your bag.`
            : `You already have the maximum available quantity of ${product.name} in your cart.`,
      }
    }
    setItems(
      current.items.map((item) => (item.key === key ? { ...item, qty: nextQty, price: product.price } : item)),
    )
    return { ok: true }
  }

  const item: CartItem = {
    key,
    productId: product.id,
    slug: product.slug,
    name: product.name,
    image: product.images[0],
    price: product.price,
    size: options.size,
    color: options.color,
    qty: Math.min(qty, available),
  }
  setItems([...current.items, item])
  return { ok: true }
}

/** One-tap add using the best in-stock variant (used by quick-add, bundles and upsells). */
export function addDefaultToCart(
  product: Product,
  preferredColor?: string,
): { ok: true; variant: { color: string; size: string } } | { ok: false; error: string } {
  const variant = defaultVariant(product, preferredColor)
  if (!variant) return { ok: false, error: `${product.name} is out of stock right now.` }
  const result = addToCart(product, { size: variant.size, color: variant.color, qty: 1 })
  if (!result.ok) return result
  return { ok: true, variant: { color: variant.color, size: variant.size } }
}

export function updateQty(key: string, qty: number) {
  const current = getCartSnapshot()
  if (qty <= 0) {
    setItems(current.items.filter((item) => item.key !== key))
    return
  }
  setItems(
    current.items.map((item) => (item.key === key ? { ...item, qty: Math.min(MAX_QTY, qty) } : item)),
  )
}

export function removeFromCart(key: string) {
  const current = getCartSnapshot()
  setItems(current.items.filter((item) => item.key !== key))
}

export function clearCart() {
  setItems([])
}

export function openCart() {
  const current = getCartSnapshot()
  state = { ...current, open: true }
  emit()
}

export function closeCart() {
  const current = getCartSnapshot()
  state = { ...current, open: false }
  emit()
}

export function cartCount(items: CartItem[]) {
  return items.reduce((sum, item) => sum + item.qty, 0)
}

export function cartSubtotal(items: CartItem[]) {
  return items.reduce((sum, item) => sum + item.price * item.qty, 0)
}
