import { buildVariants, defaultAttributes, sumVariantStock } from './catalog'
import { KID_SIZES } from './constants'
import { slugify } from './format'
import type { Department, Gender, Order, Product } from './types'

const LEGACY_CATEGORY_MAP: Record<string, { department: Department; subcategory: string }> = {
  'Classic Clogs': { department: 'clogs', subcategory: 'Classic clogs' },
  Slides: { department: 'clogs', subcategory: 'Slides' },
  Sandals: { department: 'clogs', subcategory: 'Sandals' },
  Kids: { department: 'clogs', subcategory: 'Kids’ clogs' },
  Jibbitz: { department: 'clogs', subcategory: 'Jibbitz charms' },
}

interface LegacyProduct extends Partial<Product> {
  category?: string
}

function upgradeProduct(raw: LegacyProduct, index: number): Product {
  const now = Date.now()
  const createdAt =
    typeof raw.created_at === 'string'
      ? raw.created_at
      : new Date(now - (55 - Math.min(50, index)) * 86400000).toISOString()

  if (raw.department && Array.isArray(raw.variants) && raw.variants.length > 0) {
    const variants = raw.variants.map((variant) => ({
      ...variant,
      stock: Math.max(0, Math.floor(variant.stock ?? 0)),
    }))
    return {
      id: raw.id ?? `prd_${index}`,
      name: raw.name ?? 'Nabs product',
      slug: raw.slug ?? slugify(raw.name ?? 'nabs-product'),
      department: raw.department,
      subcategory: raw.subcategory ?? 'Bundles',
      brand: raw.brand ?? 'Crocs',
      gender: raw.gender ?? 'unisex',
      price: raw.price ?? 0,
      compare_at_price: raw.compare_at_price ?? null,
      colors: raw.colors ?? Array.from(new Set(variants.map((variant) => variant.color))),
      sizes: raw.sizes ?? Array.from(new Set(variants.map((variant) => variant.size))),
      variants,
      images: raw.images?.length ? raw.images : ['/images/products/original-clog.png'],
      description: raw.description ?? '',
      featured: Boolean(raw.featured),
      is_bundle: Boolean(raw.is_bundle),
      bundle_items: raw.bundle_items ?? [],
      stock: raw.is_bundle ? (raw.stock ?? sumVariantStock(variants)) : sumVariantStock(variants),
      attributes: { ...defaultAttributes(raw.department, raw.subcategory ?? ''), ...(raw.attributes ?? {}) },
      created_at: createdAt,
    }
  }

  // Products saved before departments existed used `category` (Classic Clogs, Slides, Jibbitz…).
  const mapped = LEGACY_CATEGORY_MAP[raw.category ?? ''] ?? {
    department: 'clogs' as Department,
    subcategory: 'Classic clogs',
  }
  const colors = raw.colors?.length ? raw.colors : ['Rose Pink']
  const sizes = raw.sizes?.length ? raw.sizes : ['One size']
  const stock = Math.max(0, Math.floor(raw.stock ?? 0))
  const isKids =
    mapped.subcategory.startsWith('Kids') ||
    (sizes.length > 0 && sizes.every((size) => (KID_SIZES as string[]).includes(size)))
  const gender: Gender = isKids ? 'kids' : 'unisex'

  return {
    id: raw.id ?? `prd_${index}`,
    name: raw.name ?? 'Nabs product',
    slug: raw.slug ?? slugify(raw.name ?? 'nabs-product'),
    department: mapped.department,
    subcategory: mapped.subcategory,
    brand: 'Crocs',
    gender,
    price: raw.price ?? 0,
    compare_at_price: null,
    colors,
    sizes,
    variants: buildVariants(colors, sizes, stock),
    images: raw.images?.length ? raw.images : ['/images/products/original-clog.png'],
    description: raw.description ?? '',
    featured: Boolean(raw.featured),
    is_bundle: false,
    bundle_items: [],
    stock,
    attributes: defaultAttributes(mapped.department, mapped.subcategory),
    created_at: createdAt,
  }
}

/**
 * Upgrade any products saved in the previous (category-based) shape, keep every
 * customer-created product, then add the new department seeds that are missing.
 */
export function upgradeProducts(stored: LegacyProduct[], seed: Product[], mergeSeeds: boolean): Product[] {
  const upgraded = stored.map((product, index) => upgradeProduct(product, index))
  if (!mergeSeeds) return upgraded
  const ids = new Set(upgraded.map((product) => product.id))
  const merged = [...upgraded]
  for (const product of seed) {
    if (!ids.has(product.id)) merged.push(product)
  }
  return merged
}

/** Older order lines had no department, so backfill it from the matching product. */
export function upgradeOrders(orders: Order[], products: Product[]): Order[] {
  const byId = new Map(products.map((product) => [product.id, product]))
  return orders.map((order) => ({
    ...order,
    items: order.items.map((item) => {
      if (item.department) return item
      const product = byId.get(item.product_id)
      return {
        ...item,
        department: product?.department ?? ('clogs' as Department),
        subcategory: product?.subcategory,
        brand: product?.brand,
      }
    }),
  }))
}


