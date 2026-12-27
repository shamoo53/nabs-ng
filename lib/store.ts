'use client'

import { useSyncExternalStore } from 'react'

import {
  buildVariants,
  bundleStock,
  defaultAttributes,
  findVariant,
  firstAvailableVariant,
  productStock,
} from './catalog'
import { DEMO_ADMIN } from './constants'
import { phonesMatch, slugify } from './format'
import { upgradeOrders, upgradeProducts } from './migrate'
import { buildSeedOrders, DEFAULT_SETTINGS, SEED_PRODUCTS } from './seed'
import type {
  AuditAction,
  AuditEntry,
  CartItem,
  Customer,
  DB,
  Order,
  OrderItem,
  Product,
  Session,
  Settings,
} from './types'

/**
 * Demo-mode data layer.
 *
 * Supabase was not connected to this project, so the whole store runs on a
 * localStorage-backed mirror of the Supabase schema (products, orders,
 * order_items embedded on each order, settings, customers, session).
 * Every export below is the seam a Supabase client would replace.
 */

const PREFIX = 'nabs_ng:v1:'
const SCHEMA_VERSION = 2
const K = {
  products: `${PREFIX}products`,
  orders: `${PREFIX}orders`,
  settings: `${PREFIX}settings`,
  customers: `${PREFIX}customers`,
  session: `${PREFIX}session`,
  seeded: `${PREFIX}seeded`,
  schema: `${PREFIX}schema`,
} as const

type DBKey = 'products' | 'orders' | 'settings' | 'customers' | 'session'

const SERVER_SNAPSHOT: DB = {
  products: SEED_PRODUCTS,
  orders: [],
  settings: DEFAULT_SETTINGS,
  customers: [],
  session: null,
}

let snapshot: DB | null = null
let storageBound = false
const listeners = new Set<() => void>()

function emit() {
  listeners.forEach((listener) => listener())
}

function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function writeKey(key: DBKey, value: DB[DBKey]) {
  try {
    window.localStorage.setItem(K[key], JSON.stringify(value))
  } catch {
    // Storage is full or unavailable (private mode). The in-memory snapshot
    // keeps working for this tab; persistence simply stops.
  }
}

function seedStorage(): DB {
  const settings = DEFAULT_SETTINGS
  const orders = buildSeedOrders(settings)
  const db: DB = { products: SEED_PRODUCTS, orders, settings, customers: [], session: null }
  writeKey('products', db.products)
  writeKey('orders', db.orders)
  writeKey('settings', db.settings)
  writeKey('customers', db.customers)
  writeKey('session', db.session)
  try {
    window.localStorage.setItem(K.seeded, new Date().toISOString())
    window.localStorage.setItem(K.schema, String(SCHEMA_VERSION))
  } catch {
    // ignore
  }
  return db
}

function readFromStorage(): DB {
  try {
    if (!window.localStorage.getItem(K.seeded)) return seedStorage()
  } catch {
    return { ...SERVER_SNAPSHOT }
  }

  let schemaVersion = 1
  try {
    schemaVersion = Number(window.localStorage.getItem(K.schema) ?? '1')
  } catch {
    schemaVersion = 1
  }

  const storedProducts = readJSON<Product[]>(K.products, [])
  // One-time upgrade from the old category-based catalogue. Existing products
  // are migrated (never dropped) and the new department seeds are merged in.
  const products = upgradeProducts(storedProducts, SEED_PRODUCTS, schemaVersion < SCHEMA_VERSION)
  const orders = upgradeOrders(readJSON<Order[]>(K.orders, []), products)

  if (schemaVersion < SCHEMA_VERSION) {
    writeKey('products', products)
    writeKey('orders', orders)
    try {
      window.localStorage.setItem(K.schema, String(SCHEMA_VERSION))
    } catch {
      // ignore
    }
  }

  return {
    products,
    orders,
    settings: { ...DEFAULT_SETTINGS, ...readJSON<Partial<Settings>>(K.settings, {}) },
    customers: readJSON<Customer[]>(K.customers, []),
    session: readJSON<Session | null>(K.session, null),
  }
}

export function getDBSnapshot(): DB {
  if (typeof window === 'undefined') return SERVER_SNAPSHOT
  if (!snapshot) snapshot = readFromStorage()
  return snapshot
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  if (!storageBound && typeof window !== 'undefined') {
    storageBound = true
    window.addEventListener('storage', (event) => {
      if (event.key && event.key.startsWith(PREFIX)) {
        snapshot = readFromStorage()
        emit()
      }
    })
  }
  return () => {
    listeners.delete(listener)
  }
}

export function useDB(): DB {
  return useSyncExternalStore(subscribe, getDBSnapshot, () => SERVER_SNAPSHOT)
}

/** Re-read localStorage (called by the 10s order polling and on tab focus). */
export function refreshDB() {
  if (typeof window === 'undefined') return
  snapshot = readFromStorage()
  emit()
}

function commit(next: DB, changed: DBKey[]) {
  snapshot = next
  changed.forEach((key) => writeKey(key, next[key]))
  emit()
}

function makeId(prefix: string) {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`
}

function nowIso() {
  return new Date().toISOString()
}

function auditEntry(actor: string, action: AuditAction, note?: string): AuditEntry {
  return { id: makeId('aud'), at: nowIso(), actor, action, ...(note ? { note } : {}) }
}

/* ------------------------------------------------------------------ products */

export type ProductInput = Omit<Product, 'id'> & { id?: string }

/**
 * Variants are the single source of truth for stock. Bundles derive their
 * stock from their components and always sell as a single one-size variant.
 */
function normalizeProductInput(
  input: ProductInput,
  products: Product[],
  existing?: Product,
): ProductInput {
  const base = {
    ...input,
    attributes:
      input.attributes && Object.keys(input.attributes).length
        ? { ...defaultAttributes(input.department, input.subcategory), ...input.attributes }
        : defaultAttributes(input.department, input.subcategory),
    created_at: input.created_at || existing?.created_at || nowIso(),
    compare_at_price: input.compare_at_price && input.compare_at_price > input.price ? input.compare_at_price : null,
  }

  if (input.is_bundle) {
    const bundleItems = (input.bundle_items ?? []).filter(
      (item) => item.productId && item.productId !== input.id && item.qty > 0,
    )
    const stock = bundleStock(bundleItems, products, input.id)
    const variants = [
      { id: 'var_multicolor-one-size', color: 'Multicolor', size: 'One size', stock },
    ]
    return {
      ...base,
      is_bundle: true,
      bundle_items: bundleItems,
      colors: ['Multicolor'],
      sizes: ['One size'],
      variants,
      stock,
    }
  }

  const colors = input.colors.length ? input.colors : ['Rose Pink']
  const sizes = input.sizes.length ? input.sizes : ['One size']
  const provided = (input.variants ?? []).filter(
    (variant) => colors.includes(variant.color) && sizes.includes(variant.size),
  )
  const fallback = buildVariants(colors, sizes, Math.max(0, input.stock ?? 0))
  const variants = fallback.map((variant) => {
    const match = provided.find(
      (entry) => entry.color === variant.color && entry.size === variant.size,
    )
    return {
      id: variant.id,
      color: variant.color,
      size: variant.size,
      stock: Math.max(0, Math.floor(match?.stock ?? 0)),
    }
  })
  const stock = variants.reduce((sum, variant) => sum + variant.stock, 0)
  return {
    ...base,
    is_bundle: false,
    bundle_items: [],
    colors,
    sizes,
    variants,
    stock,
  }
}

export function saveProduct(input: ProductInput): Product {
  const db = getDBSnapshot()
  const existing = input.id ? db.products.find((p) => p.id === input.id) : undefined
  const baseSlug = slugify(input.slug || input.name) || 'nabs-product'
  const otherSlugs = db.products.filter((p) => p.id !== input.id).map((p) => p.slug)
  let slug = baseSlug
  let n = 2
  while (otherSlugs.includes(slug)) {
    slug = `${baseSlug}-${n++}`
  }

  const normalized = normalizeProductInput({ ...input, slug }, db.products, existing)

  if (input.id) {
    const updated: Product = {
      ...(existing ?? ({} as Product)),
      ...normalized,
      id: input.id,
      slug,
    }
    commit(
      { ...db, products: db.products.map((p) => (p.id === input.id ? updated : p)) },
      ['products'],
    )
    return updated
  }

  const created: Product = { ...normalized, id: makeId('prd'), slug }
  commit({ ...db, products: [created, ...db.products] }, ['products'])
  return created
}

export function deleteProduct(id: string) {
  const db = getDBSnapshot()
  commit({ ...db, products: db.products.filter((p) => p.id !== id) }, ['products'])
}

/* -------------------------------------------------------------------- orders */

function nextOrderCode(orders: Order[]) {
  const used = new Set(orders.map((o) => o.order_code))
  let code = ''
  do {
    code = `NAB-${Math.floor(10000 + Math.random() * 89999)}`
  } while (used.has(code))
  return code
}

export interface CheckoutDetails {
  customer_name: string
  phone: string
  email: string
  address: string
  city: string
  state: string
  note: string
}

export interface CheckoutPayload {
  details: CheckoutDetails
  items: CartItem[]
  receipt: { url: string; name: string }
  userId?: string | null
  /** Reserved at the payment step so the customer can use it as the transfer narration. */
  orderCode?: string
}

export function reserveOrderCode() {
  return nextOrderCode(getDBSnapshot().orders)
}

export type CreateOrderResult = { ok: true; order: Order } | { ok: false; error: string }

export function createOrder(payload: CheckoutPayload): CreateOrderResult {
  const db = getDBSnapshot()
  if (!payload.items.length) return { ok: false, error: 'Your cart is empty.' }
  if (!payload.receipt.url) return { ok: false, error: 'Upload your payment receipt to continue.' }

  const items: OrderItem[] = []
  for (const cartItem of payload.items) {
    const product = db.products.find((p) => p.id === cartItem.productId)
    if (!product) return { ok: false, error: `${cartItem.name} is no longer available. Remove it from your cart.` }
    const qty = Math.floor(cartItem.qty)
    if (qty < 1 || qty > 10) return { ok: false, error: `Choose between 1 and 10 of ${product.name}.` }
    if (!product.sizes.includes(cartItem.size) || !product.colors.includes(cartItem.color)) {
      return { ok: false, error: `The selected size or colour for ${product.name} is no longer available.` }
    }
    const variant = findVariant(product, cartItem.color, cartItem.size)
    const available = variant ? variant.stock : productStock(product)
    if (available < qty) {
      return {
        ok: false,
        error:
          available < 1
            ? `${product.name} in ${cartItem.color}, size ${cartItem.size} just sold out. Pick another option.`
            : `Only ${available} left of ${product.name} in ${cartItem.color}, size ${cartItem.size}. Adjust your quantity and try again.`,
      }
    }
    items.push({
      id: makeId('oi'),
      order_id: '',
      product_id: product.id,
      name: product.name,
      slug: product.slug,
      image: product.images[0],
      price: product.price,
      size: cartItem.size,
      color: cartItem.color,
      qty,
      department: product.department,
      subcategory: product.subcategory,
      brand: product.brand,
    })
  }

  const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0)
  const delivery_fee = db.settings.delivery_fee
  const reserved = payload.orderCode?.trim().toUpperCase()
  const orderCode =
    reserved && !db.orders.some((o) => o.order_code === reserved) ? reserved : nextOrderCode(db.orders)
  const orderId = makeId('ord')
  const createdAt = nowIso()
  const placedBy = payload.details.customer_name || payload.details.email

  const order: Order = {
    id: orderId,
    order_code: orderCode,
    ...payload.details,
    subtotal,
    delivery_fee,
    total: subtotal + delivery_fee,
    status: 'pending',
    receipt_url: payload.receipt.url,
    receipt_name: payload.receipt.name,
    rejection_reason: null,
    confirmed_by: null,
    confirmed_at: null,
    created_at: createdAt,
    user_id: payload.userId ?? null,
    items: items.map((i) => ({ ...i, order_id: orderId })),
    audit: [
      { id: makeId('aud'), at: createdAt, actor: placedBy, action: 'placed' },
      auditEntry(placedBy, 'receipt_uploaded', `Receipt uploaded (${payload.receipt.name})`),
    ],
  }

  commit({ ...db, orders: [order, ...db.orders] }, ['orders'])
  return { ok: true, order }
}

export function findOrder(orders: Order[], code: string) {
  const wanted = code.trim().toLowerCase()
  return orders.find((o) => o.order_code.toLowerCase() === wanted)
}

export type ActionResult = { ok: true } | { ok: false; error: string }

function deductVariantStock(product: Product, color: string, size: string, qty: number): Product {
  const match = findVariant(product, color, size)
  const variants = match
    ? product.variants.map((variant) =>
        variant.id === match.id
          ? { ...variant, stock: Math.max(0, variant.stock - qty) }
          : variant,
      )
    : product.variants
  const stock = variants.reduce((sum, variant) => sum + variant.stock, 0)
  return { ...product, variants, stock: product.is_bundle ? product.stock : stock }
}

export function approveOrder(code: string, adminName: string): ActionResult {
  const db = getDBSnapshot()
  const order = findOrder(db.orders, code)
  if (!order) return { ok: false, error: 'Order not found.' }
  if (order.status !== 'pending') return { ok: false, error: 'This order is no longer awaiting review.' }

  const stockMap = new Map(db.products.map((product) => [product.id, product]))
  const componentDeductions: { productId: string; qty: number }[] = []

  for (const item of order.items) {
    const product = stockMap.get(item.product_id)
    if (!product) continue
    stockMap.set(product.id, deductVariantStock(product, item.color, item.size, item.qty))
    if (product.is_bundle) {
      for (const component of product.bundle_items ?? []) {
        componentDeductions.push({ productId: component.productId, qty: component.qty * item.qty })
      }
    }
  }

  for (const deduction of componentDeductions) {
    const component = stockMap.get(deduction.productId)
    if (!component) continue
    const variant = firstAvailableVariant(component) ?? component.variants[0]
    if (!variant) continue
    stockMap.set(
      component.id,
      deductVariantStock(component, variant.color, variant.size, deduction.qty),
    )
  }

  const products = db.products.map((product) => {
    const next = stockMap.get(product.id) ?? product
    if (!next.is_bundle) return next
    const cap = bundleStock(next.bundle_items ?? [], Array.from(stockMap.values()), next.id)
    const variants = next.variants.map((variant) => ({
      ...variant,
      stock: Math.min(variant.stock, cap),
    }))
    return { ...next, variants, stock: variants.reduce((sum, variant) => sum + variant.stock, 0) }
  })

  const updated: Order = {
    ...order,
    status: 'paid',
    confirmed_by: adminName,
    confirmed_at: nowIso(),
    rejection_reason: null,
    audit: [...order.audit, auditEntry(adminName, 'approved', 'Money confirmed in the Nabs_ng bank account.')],
  }

  commit(
    { ...db, products, orders: db.orders.map((o) => (o.id === order.id ? updated : o)) },
    ['orders', 'products'],
  )
  return { ok: true }
}

export function rejectOrder(code: string, reason: string, adminName: string): ActionResult {
  const db = getDBSnapshot()
  const order = findOrder(db.orders, code)
  if (!order) return { ok: false, error: 'Order not found.' }
  if (order.status !== 'pending') return { ok: false, error: 'This order is no longer awaiting review.' }
  const trimmed = reason.trim()
  if (trimmed.length < 5) return { ok: false, error: 'Give the customer a clear reason for the rejection.' }

  const updated: Order = {
    ...order,
    status: 'rejected',
    rejection_reason: trimmed,
    audit: [...order.audit, auditEntry(adminName, 'rejected', trimmed)],
  }
  commit({ ...db, orders: db.orders.map((o) => (o.id === order.id ? updated : o)) }, ['orders'])
  return { ok: true }
}

export function resubmitReceipt(code: string, receipt: { url: string; name: string }): ActionResult {
  const db = getDBSnapshot()
  const order = findOrder(db.orders, code)
  if (!order) return { ok: false, error: 'Order not found.' }
  if (order.status !== 'rejected') {
    return { ok: false, error: 'You can only upload a new receipt after a rejection.' }
  }
  const updated: Order = {
    ...order,
    status: 'pending',
    rejection_reason: null,
    receipt_url: receipt.url,
    receipt_name: receipt.name,
    audit: [
      ...order.audit,
      auditEntry(order.customer_name, 'receipt_reuploaded', `New receipt uploaded (${receipt.name})`),
    ],
  }
  commit({ ...db, orders: db.orders.map((o) => (o.id === order.id ? updated : o)) }, ['orders'])
  return { ok: true }
}

export function lookupOrders(identifier: string, code: string): Order[] {
  const db = getDBSnapshot()
  const needle = identifier.trim().toLowerCase()
  const order = findOrder(db.orders, code)
  if (!order) return []
  const matchesIdentifier =
    order.email.toLowerCase() === needle || phonesMatch(order.phone, identifier)
  return matchesIdentifier ? [order] : []
}

/* ----------------------------------------------------------------- settings */

export function updateSettings(next: Settings) {
  const db = getDBSnapshot()
  commit({ ...db, settings: next }, ['settings'])
}

export function resetDemoData() {
  try {
    ;(Object.keys(K) as (keyof typeof K)[]).forEach((key) => window.localStorage.removeItem(K[key]))
    window.localStorage.removeItem(`${PREFIX}cart`)
  } catch {
    // ignore
  }
  snapshot = null
  snapshot = readFromStorage()
  emit()
}

/* --------------------------------------------------------------------- auth */

export function adminLogin(email: string, password: string): ActionResult {
  if (email.trim().toLowerCase() !== DEMO_ADMIN.email || password !== DEMO_ADMIN.password) {
    return { ok: false, error: 'Those admin details did not match. Check the demo credentials below.' }
  }
  const db = getDBSnapshot()
  commit(
    { ...db, session: { role: 'admin', name: DEMO_ADMIN.name, email: DEMO_ADMIN.email } },
    ['session'],
  )
  return { ok: true }
}

export function customerSignUp(name: string, email: string, password: string): ActionResult {
  const db = getDBSnapshot()
  const cleanEmail = email.trim().toLowerCase()
  if (db.customers.some((c) => c.email === cleanEmail)) {
    return { ok: false, error: 'An account with this email already exists. Log in instead.' }
  }
  const customer: Customer = {
    id: makeId('cus'),
    name: name.trim(),
    email: cleanEmail,
    password,
    created_at: nowIso(),
  }
  const session: Session = {
    role: 'customer',
    name: customer.name,
    email: customer.email,
    customerId: customer.id,
  }
  commit({ ...db, customers: [...db.customers, customer], session }, ['customers', 'session'])
  return { ok: true }
}

export function customerLogin(email: string, password: string): ActionResult {
  const db = getDBSnapshot()
  const cleanEmail = email.trim().toLowerCase()
  const customer = db.customers.find((c) => c.email === cleanEmail)
  if (!customer || customer.password !== password) {
    return { ok: false, error: 'Email or password is incorrect.' }
  }
  const session: Session = {
    role: 'customer',
    name: customer.name,
    email: customer.email,
    customerId: customer.id,
  }
  commit({ ...db, session }, ['session'])
  return { ok: true }
}

export function logout() {
  const db = getDBSnapshot()
  commit({ ...db, session: null }, ['session'])
}

export function ordersForCustomer(orders: Order[], session: Session | null) {
  if (!session || session.role !== 'customer') return []
  return orders.filter(
    (o) => o.user_id === session.customerId || o.email.toLowerCase() === session.email.toLowerCase(),
  )
}
