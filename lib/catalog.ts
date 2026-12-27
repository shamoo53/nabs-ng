import { DEPARTMENT_META, KID_SIZES } from './constants'
import { slugify } from './format'
import type {
  Department,
  Product,
  ProductAttributes,
  ProductVariant,
} from './types'

export function variantKey(color: string, size: string) {
  return `${color}::${size}`
}

export function variantId(color: string, size: string) {
  return `var_${slugify(`${color}-${size}`)}`
}

/** Spread a total stock count evenly across every colour × size combination. */
export function buildVariants(
  colors: string[],
  sizes: string[],
  totalStock: number,
  outOfStock: string[] = [],
): ProductVariant[] {
  const combos: { color: string; size: string }[] = []
  for (const color of colors) {
    for (const size of sizes) combos.push({ color, size })
  }
  const total = Math.max(0, Math.floor(totalStock))
  const base = combos.length ? Math.floor(total / combos.length) : 0
  let remainder = combos.length ? total % combos.length : 0
  const empty = new Set(outOfStock.map((key) => key.replace(/\s*\|\|\s*/g, '::')))

  return combos.map(({ color, size }) => {
    let stock = base
    if (remainder > 0) {
      stock += 1
      remainder -= 1
    }
    if (empty.has(variantKey(color, size)) || empty.has(`${color} · ${size}`)) stock = 0
    return { id: variantId(color, size), color, size, stock }
  })
}

export function sumVariantStock(variants: ProductVariant[]) {
  return variants.reduce((sum, variant) => sum + Math.max(0, variant.stock), 0)
}

export function productStock(product: Product) {
  if (product.variants?.length) return sumVariantStock(product.variants)
  return Math.max(0, product.stock ?? 0)
}

export function findVariant(product: Product, color: string, size: string) {
  return product.variants?.find((variant) => variant.color === color && variant.size === size)
}

export function variantStock(product: Product, color: string, size: string) {
  const variant = findVariant(product, color, size)
  if (variant) return variant.stock
  if (product.colors.includes(color) && product.sizes.includes(size)) return productStock(product)
  return 0
}

/** Stock per size for one colourway — zero means the size is crossed out. */
export function sizeStockMap(product: Product, color: string) {
  const map: Record<string, number> = {}
  for (const size of product.sizes) map[size] = variantStock(product, color, size)
  return map
}

export function availableSizes(product: Product, color: string) {
  return product.sizes.filter((size) => variantStock(product, color, size) > 0)
}

export function colorHasStock(product: Product, color: string) {
  return product.sizes.some((size) => variantStock(product, color, size) > 0)
}

export function firstAvailableVariant(product: Product, preferredColor?: string) {
  const colors = preferredColor
    ? [preferredColor, ...product.colors.filter((color) => color !== preferredColor)]
    : product.colors
  for (const color of colors) {
    const match = product.variants?.find(
      (variant) => variant.color === color && variant.stock > 0,
    )
    if (match) return match
  }
  return null
}

/** Best default size for a one-tap add: size 40 for adult footwear, else the middle stocked size. */
export function defaultVariant(product: Product, preferredColor?: string): ProductVariant | null {
  const color = preferredColor ?? product.colors[0]
  const inStock = (product.variants ?? []).filter(
    (variant) => variant.color === color && variant.stock > 0,
  )
  const pool = inStock.length
    ? inStock
    : (product.variants ?? []).filter((variant) => variant.stock > 0)
  if (!pool.length) return null

  const preferred = pool.find((variant) => variant.size === '40')
  if (preferred) return preferred
  if (product.sizes.includes('M')) {
    const medium = pool.find((variant) => variant.size === 'M')
    if (medium) return medium
  }
  return pool[Math.floor(pool.length / 2)]
}

export function isSoldOut(product: Product) {
  return productStock(product) < 1
}

export function isCharmsProduct(product: Product) {
  return product.subcategory === 'Jibbitz charms'
}

/** True footwear, excluding charms and bundles. */
export function isFootwear(product: Product) {
  if (product.is_bundle) return false
  if (product.department === 'clogs') return !isCharmsProduct(product)
  return product.department === 'skechers'
}

export function isKidsSizing(product: Product) {
  return product.sizes.length > 0 && product.sizes.every((size) => (KID_SIZES as string[]).includes(size))
}

export function hasSizeGuide(product: Product) {
  return (
    product.department === 'skechers' ||
    (product.department === 'clogs' && !isCharmsProduct(product) && !product.is_bundle)
  )
}

export function departmentCounts(products: Product[]) {
  const counts: Record<string, number> = {}
  for (const product of products) {
    counts[product.department] = (counts[product.department] ?? 0) + 1
  }
  return counts
}

export function productSearchText(product: Product) {
  return [
    product.name,
    DEPARTMENT_META[product.department]?.label ?? product.department,
    product.subcategory,
    product.brand,
    product.gender,
    product.description,
    ...product.colors,
    ...product.sizes,
  ]
    .join(' ')
    .toLowerCase()
}

/** Sensible filter facets for a subcategory — admins never have to fill them by hand. */
export function defaultAttributes(department: Department, subcategory: string): ProductAttributes {
  if (department === 'clogs') {
    const style = subcategory.startsWith('Platform')
      ? 'Platform'
      : subcategory.startsWith('Lined')
        ? 'Lined'
        : subcategory.startsWith('Kids')
          ? 'Kids'
          : subcategory === 'Slides'
            ? 'Slides'
            : subcategory === 'Sandals'
              ? 'Sandals'
              : subcategory === 'Jibbitz charms'
                ? 'Charms'
                : 'Classic'
    const heel =
      style === 'Platform'
        ? 'Platform 4cm'
        : style === 'Slides' || style === 'Sandals'
          ? 'Low 3cm'
          : 'Flat'
    return { style, heel }
  }
  if (department === 'bags') {
    const capacity =
      subcategory === 'Tote bags'
        ? 'Large'
        : subcategory === 'Backpacks'
          ? 'Medium'
          : subcategory === 'Mini bags'
            ? 'Mini'
            : 'Small'
    const strap =
      subcategory === 'Tote bags'
        ? 'Top handle'
        : subcategory === 'Backpacks'
          ? 'Backpack straps'
          : subcategory === 'Crossbody bags'
            ? 'Adjustable'
            : 'Crossbody'
    return { capacity, strap }
  }
  if (department === 'skechers') {
    const sole =
      subcategory === 'Sneakers'
        ? 'Air cushion'
        : subcategory === 'Slip-ons' || subcategory === 'Walking shoes'
          ? 'Memory foam'
          : subcategory === 'Sandals'
            ? 'EVA'
            : 'EVA'
    return { width: 'Standard', sole }
  }
  const cushioning =
    subcategory === 'Cushioned socks' ? 'Maximum' : subcategory === 'Ankle socks' ? 'Light' : 'Medium'
  const length = subcategory === 'Ankle socks' || subcategory === 'Multipacks' ? 'Ankle' : 'Crew'
  return { cushioning, length }
}

const LOOK_ALIKE: Record<Department, Department[]> = {
  clogs: ['socks', 'bags'],
  bags: ['clogs', 'socks'],
  skechers: ['socks', 'bags'],
  socks: ['clogs', 'skechers'],
}

/** "Complete the look": items from other departments that finish the outfit. */
export function completeTheLook(product: Product, products: Product[]) {
  const order = LOOK_ALIKE[product.department]
  const picks: Product[] = []
  for (const department of order) {
    const matches = products.filter(
      (item) =>
        item.id !== product.id && !item.is_bundle && item.department === department && !isSoldOut(item),
    )
    const featured = matches.filter((item) => item.featured)
    picks.push(...featured.slice(0, 2), ...matches.slice(0, 2))
  }
  const seen = new Set<string>()
  return picks.filter((item) => {
    if (seen.has(item.id)) return false
    seen.add(item.id)
    return true
  }).slice(0, 4)
}

const FREQUENT_PAIR: Record<Department, Department> = {
  clogs: 'socks',
  bags: 'clogs',
  skechers: 'socks',
  socks: 'clogs',
}

/** "Frequently bought with" hint shown on product cards. */
export function frequentlyBoughtWith(product: Product, products: Product[]) {
  if (product.is_bundle) return null
  if (product.department === 'clogs' && isCharmsProduct(product)) return null
  const target = FREQUENT_PAIR[product.department]
  const preferKids = product.gender === 'kids'
  const matches = products.filter((item) => {
    if (item.id === product.id || item.is_bundle || item.department !== target) return false
    if (isSoldOut(item)) return false
    if (target === 'clogs' && isCharmsProduct(item)) return false
    const isKidsItem =
      item.gender === 'kids' || item.subcategory === 'Kids’ clogs' || item.subcategory === 'Kids’ shoes'
    if (isKidsItem && !preferKids) return false
    return true
  })
  return (
    matches
      .sort(
        (a, b) =>
          Number(b.featured) - Number(a.featured) ||
          Number(b.sizes.includes('M')) - Number(a.sizes.includes('M')) ||
          a.price - b.price,
      )[0] ?? null
  )
}

export function findUpsellSocks(products: Product[]) {
  return (
    products
      .filter(
        (item) => item.department === 'socks' && !item.is_bundle && !isSoldOut(item),
      )
      .sort((a, b) => a.price - b.price)[0] ?? null
  )
}

export function findUpsellBag(products: Product[]) {
  return (
    products
      .filter((item) => item.department === 'bags' && !item.is_bundle && !isSoldOut(item))
      .sort((a, b) => a.price - b.price)[0] ?? null
  )
}

/** Bundle stock is always limited by its least abundant component. */
export function bundleStock(
  items: { productId: string; qty: number }[],
  products: Product[],
  ignoreId?: string,
) {
  let min = Number.POSITIVE_INFINITY
  for (const item of items) {
    const component = products.find(
      (product) => product.id === item.productId && product.id !== ignoreId,
    )
    if (!component || item.qty < 1) return 0
    min = Math.min(min, Math.floor(productStock(component) / item.qty))
  }
  return Number.isFinite(min) ? Math.max(0, min) : 0
}

export function discountPercent(product: Product) {
  if (!product.compare_at_price || product.compare_at_price <= product.price) return 0
  return Math.round(((product.compare_at_price - product.price) / product.compare_at_price) * 100)
}
