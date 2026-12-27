'use client'

import { Link2, Loader2, Plus, Star, Trash2, Upload } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { toast } from 'sonner'

import { Modal } from '@/components/modal'
import { bundleStock, defaultAttributes, variantId, variantKey } from '@/lib/catalog'
import {
  BRANDS,
  COLOR_CHOICES,
  DEPARTMENTS,
  DEPARTMENT_FILTERS,
  DEPARTMENT_META,
  GENDERS,
  GENDER_LABELS,
  SIZE_SETS,
  SUBCATEGORIES,
  colorHex,
} from '@/lib/constants'
import { formatNaira } from '@/lib/format'
import { prepareProductImage } from '@/lib/image'
import { saveProduct, useDB, type ProductInput } from '@/lib/store'
import type {
  Brand,
  Department,
  Gender,
  Product,
  ProductAttributes,
} from '@/lib/types'
import { cn } from '@/lib/utils'

const MAX_IMAGES = 5

interface BundleDraft {
  productId: string
  qty: string
}

interface Draft {
  name: string
  department: Department
  subcategory: string
  brand: Brand
  gender: Gender
  price: string
  compare_at_price: string
  description: string
  featured: boolean
  colors: string[]
  sizes: string[]
  stock: Record<string, string>
  images: string[]
  is_bundle: boolean
  bundle_items: BundleDraft[]
}

const DEFAULT_SIZES: Record<Department, string[]> = {
  clogs: ['38', '39', '40', '41', '42'],
  bags: ['One size'],
  skechers: ['40', '41', '42', '43'],
  socks: ['S', 'M', 'L'],
}

function draftFromProduct(product: Product | null): Draft {
  if (product) {
    const stock: Record<string, string> = {}
    for (const variant of product.variants ?? []) {
      stock[variantKey(variant.color, variant.size)] = String(variant.stock)
    }
    return {
      name: product.name,
      department: product.department,
      subcategory: product.subcategory,
      brand: product.brand,
      gender: product.gender,
      price: String(product.price),
      compare_at_price: product.compare_at_price ? String(product.compare_at_price) : '',
      description: product.description,
      featured: product.featured,
      colors: product.colors,
      sizes: product.sizes,
      stock,
      images: product.images,
      is_bundle: Boolean(product.is_bundle),
      bundle_items: (product.bundle_items ?? []).map((item) => ({
        productId: item.productId,
        qty: String(item.qty),
      })),
    }
  }
  return {
    name: '',
    department: 'clogs',
    subcategory: SUBCATEGORIES.clogs[0],
    brand: 'Crocs',
    gender: 'unisex',
    price: '',
    compare_at_price: '',
    description: '',
    featured: false,
    colors: ['Rose Pink'],
    sizes: DEFAULT_SIZES.clogs,
    stock: {},
    images: [],
    is_bundle: false,
    bundle_items: [],
  }
}

function ErrorText({ id, message }: { id: string; message?: string }) {
  if (!message) return null
  return (
    <p id={id} role="alert" className="mt-1.5 text-xs font-semibold text-destructive">
      {message}
    </p>
  )
}

function mergedAttributes(
  product: Product | null,
  department: Department,
  subcategory: string,
): ProductAttributes {
  const defaults = defaultAttributes(department, subcategory)
  if (!product || product.department !== department || product.subcategory !== subcategory) {
    return defaults
  }
  const result: ProductAttributes = { ...defaults }
  for (const def of DEPARTMENT_FILTERS[department]) {
    const existing = product.attributes?.[def.key]
    if (existing && def.options.includes(existing)) result[def.key] = existing
  }
  return result
}

interface ValidationResult {
  errors: Record<string, string>
  input?: ProductInput
}

function validateDraft(
  draft: Draft,
  products: Product[],
  editing: Product | null,
): ValidationResult {
  const errors: Record<string, string> = {}
  const name = draft.name.trim()
  if (name.length < 2) errors.name = 'Give the product a name (at least 2 characters).'
  if (name.length > 60) errors.name = 'Keep the name under 60 characters.'

  const price = Number(draft.price)
  if (!draft.price.trim() || !Number.isFinite(price) || price < 500) {
    errors.price = 'Enter a price of ₦500 or more.'
  }

  let compareAt: number | null = null
  if (draft.compare_at_price.trim()) {
    compareAt = Number(draft.compare_at_price)
    if (!Number.isFinite(compareAt) || compareAt < 500) {
      errors.compare_at_price = 'Compare-at price must be ₦500 or more.'
    } else if (Number.isFinite(price) && compareAt <= price) {
      errors.compare_at_price = 'Compare-at price must be higher than the selling price.'
    }
  }

  const description = draft.description.trim()
  if (description.length < 20) errors.description = 'Write at least 20 characters so customers know what they are buying.'
  if (description.length > 700) errors.description = 'Keep the description under 700 characters.'

  if (!SUBCATEGORIES[draft.department].includes(draft.subcategory)) {
    errors.subcategory = 'Choose a subcategory for this department.'
  }
  if (!draft.brand) errors.brand = 'Choose a brand.'

  if (draft.images.length < 1) errors.images = 'Add at least one product image.'
  if (draft.images.length > MAX_IMAGES) errors.images = `Up to ${MAX_IMAGES} images per product.`

  if (draft.is_bundle) {
    if (draft.bundle_items.length < 1) {
      errors.bundle_items = 'Add at least one product to the bundle.'
    }
    const seen = new Set<string>()
    draft.bundle_items.forEach((item, index) => {
      const component = products.find((entry) => entry.id === item.productId)
      if (!component) {
        errors[`bundle_${index}`] = 'Choose a product for this bundle line.'
        return
      }
      if (component.id === editing?.id) {
        errors[`bundle_${index}`] = 'A bundle cannot include itself.'
        return
      }
      if (component.is_bundle) {
        errors[`bundle_${index}`] = 'Bundles can only include single products.'
        return
      }
      if (seen.has(component.id)) {
        errors[`bundle_${index}`] = 'Each product can appear once — raise its quantity instead.'
        return
      }
      seen.add(component.id)
      const qty = Number(item.qty)
      if (!/^\d+$/.test(item.qty.trim()) || qty < 1 || qty > 9) {
        errors[`bundle_${index}`] = 'Quantity must be a whole number from 1 to 9.'
      }
    })

    const bundleItems = draft.bundle_items
      .filter((item) => !errors[`bundle_${draft.bundle_items.indexOf(item)}`])
      .map((item) => ({ productId: item.productId, qty: Number(item.qty) }))

    if (Object.keys(errors).length === 0) {
      return {
        errors,
        input: {
          id: editing?.id,
          name,
          slug: editing?.slug ?? '',
          department: draft.department,
          subcategory: draft.subcategory,
          brand: draft.brand,
          gender: draft.gender,
          price: Math.round(price),
          compare_at_price: compareAt,
          colors: ['Multicolor'],
          sizes: ['One size'],
          variants: [
            {
              id: variantId('Multicolor', 'One size'),
              color: 'Multicolor',
              size: 'One size',
              stock: bundleStock(bundleItems, products, editing?.id ?? ''),
            },
          ],
          images: draft.images,
          description,
          featured: draft.featured,
          is_bundle: true,
          bundle_items: bundleItems,
          stock: 0,
          attributes: mergedAttributes(editing, draft.department, draft.subcategory),
          created_at: editing?.created_at ?? new Date().toISOString(),
        },
      }
    }
    return { errors }
  }

  if (draft.colors.length < 1) errors.colors = 'Pick at least one colour.'
  if (draft.sizes.length < 1) errors.sizes = 'Pick at least one size.'

  const variants: { id: string; color: string; size: string; stock: number }[] = []
  for (const color of draft.colors) {
    for (const size of draft.sizes) {
      const key = variantKey(color, size)
      const raw = (draft.stock[key] ?? '5').trim()
      if (raw === '' || !/^\d+$/.test(raw) || Number(raw) > 9999) {
        errors[`stock_${key}`] = 'Enter a whole number from 0 to 9999.'
        continue
      }
      variants.push({ id: variantId(color, size), color, size, stock: Number(raw) })
    }
  }

  if (Object.keys(errors).length > 0) return { errors }

  return {
    errors,
    input: {
      id: editing?.id,
      name,
      slug: editing?.slug ?? '',
      department: draft.department,
      subcategory: draft.subcategory,
      brand: draft.brand,
      gender: draft.gender,
      price: Math.round(price),
      compare_at_price: compareAt,
      colors: draft.colors,
      sizes: draft.sizes,
      variants,
      images: draft.images,
      description,
      featured: draft.featured,
      is_bundle: false,
      bundle_items: [],
      stock: variants.reduce((sum, variant) => sum + variant.stock, 0),
      attributes: mergedAttributes(editing, draft.department, draft.subcategory),
      created_at: editing?.created_at ?? new Date().toISOString(),
    },
  }
}

export function ProductForm({
  open,
  onOpenChange,
  product,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  product: Product | null
}) {
  const { products: allProducts } = useDB()
  const [draft, setDraft] = useState<Draft>(() => draftFromProduct(product))
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [uploading, setUploading] = useState(false)
  const [urlInput, setUrlInput] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open) {
      setDraft(draftFromProduct(product))
      setErrors({})
      setUrlInput('')
      setUploading(false)
    }
  }, [open, product])

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => {
    setDraft((current) => ({ ...current, [key]: value }))
    setErrors({})
  }

  const productById = (id: string) => allProducts.find((entry) => entry.id === id) ?? null

  const sizeSets = SIZE_SETS[draft.department]
  const validSizes = useMemo(
    () => new Set(sizeSets.flatMap((set) => set.sizes)),
    [sizeSets],
  )

  const changeDepartment = (department: Department) => {
    setDraft((current) => ({
      ...current,
      department,
      subcategory: SUBCATEGORIES[department][0],
      brand: DEPARTMENT_META[department].brand,
      sizes: DEFAULT_SIZES[department],
      stock: {},
    }))
    setErrors({})
  }

  const toggleColor = (color: string) => {
    setDraft((current) => ({
      ...current,
      colors: current.colors.includes(color)
        ? current.colors.filter((value) => value !== color)
        : [...current.colors, color],
    }))
    setErrors({})
  }

  const toggleSize = (size: string) => {
    if (!validSizes.has(size)) return
    setDraft((current) => ({
      ...current,
      sizes: current.sizes.includes(size)
        ? current.sizes.filter((value) => value !== size)
        : [...current.sizes, size],
    }))
    setErrors({})
  }

  const setVariantStock = (key: string, value: string) => {
    setDraft((current) => ({ ...current, stock: { ...current.stock, [key]: value } }))
    setErrors((current) => {
      if (!current[`stock_${key}`]) return current
      const next = { ...current }
      delete next[`stock_${key}`]
      return next
    })
  }

  const toggleBundle = (value: boolean) => {
    setDraft((current) => ({
      ...current,
      is_bundle: value,
      bundle_items: value && current.bundle_items.length === 0
        ? [{ productId: '', qty: '1' }]
        : current.bundle_items,
    }))
    setErrors({})
  }

  const addBundleItem = () => {
    setDraft((current) => ({
      ...current,
      bundle_items: [...current.bundle_items, { productId: '', qty: '1' }],
    }))
    setErrors({})
  }

  const updateBundleItem = (index: number, patch: Partial<BundleDraft>) => {
    setDraft((current) => ({
      ...current,
      bundle_items: current.bundle_items.map((item, itemIndex) =>
        itemIndex === index ? { ...item, ...patch } : item,
      ),
    }))
    setErrors({})
  }

  const removeBundleItem = (index: number) => {
    setDraft((current) => ({
      ...current,
      bundle_items: current.bundle_items.filter((_, itemIndex) => itemIndex !== index),
    }))
    setErrors({})
  }

  const applyImages = (next: string[]) => {
    set('images', next.slice(0, MAX_IMAGES))
  }

  const handleFiles = async (files: FileList | null) => {
    if (!files?.length) return
    const room = MAX_IMAGES - draft.images.length
    if (room <= 0) {
      toast.error(`You can add up to ${MAX_IMAGES} images per product.`)
      return
    }
    const chosen = Array.from(files).slice(0, room)
    if (files.length > room) {
      toast('Some files were skipped', { description: `Only ${MAX_IMAGES} images fit on a product.` })
    }
    setUploading(true)
    try {
      const prepared: string[] = []
      for (const file of chosen) {
        prepared.push(await prepareProductImage(file))
      }
      setDraft((current) => ({ ...current, images: [...current.images, ...prepared].slice(0, MAX_IMAGES) }))
      setErrors((current) => ({ ...current, images: '' }))
    } catch (error) {
      toast.error('Image upload failed', {
        description: error instanceof Error ? error.message : 'Try a smaller image.',
      })
    } finally {
      setUploading(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  const addImageUrl = () => {
    const value = urlInput.trim()
    if (!/^(https?:\/\/|\/)/i.test(value)) {
      toast.error('Enter a valid image URL', {
        description: 'Use a full https:// link or a path like /images/products/original-clog.png',
      })
      return
    }
    if (draft.images.length >= MAX_IMAGES) {
      toast.error(`You can add up to ${MAX_IMAGES} images per product.`)
      return
    }
    applyImages([...draft.images, value])
    setUrlInput('')
  }

  const onSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    const result = validateDraft(draft, allProducts, product)
    if (!result.input) {
      setErrors(result.errors)
      const first = Object.keys(result.errors)[0]
      toast.error('Check the form and try again', {
        description: first ? result.errors[first] : 'Some fields need attention.',
      })
      return
    }
    const saved = saveProduct(result.input)
    toast.success(product ? `${saved.name} updated` : `${saved.name} added to the shop`, {
      description: product
        ? 'The storefront shows the new details straight away.'
        : 'Customers can now find it in the shop.',
    })
    onOpenChange(false)
  }

  const parsedTotalStock = draft.colors.reduce(
    (sum, color) =>
      sum +
      draft.sizes.reduce((sizeSum, size) => {
        const raw = (draft.stock[variantKey(color, size)] ?? '5').trim()
        return sizeSum + (raw !== '' && /^\d+$/.test(raw) ? Number(raw) : 0)
      }, 0),
    0,
  )

  const bundleComponents = draft.bundle_items.map((item) => productById(item.productId))
  const bundleStockEstimate = bundleStock(
    draft.bundle_items
      .map((item, index) => ({ productId: item.productId, qty: Number(item.qty) || 0, index }))
      .filter((item) => bundleComponents[item.index] && item.qty > 0)
      .map(({ productId, qty }) => ({ productId, qty })),
    allProducts,
    product?.id ?? '',
  )
  const bundleCompareValue = draft.bundle_items.reduce((sum, item) => {
    const component = productById(item.productId)
    const qty = Number(item.qty) || 0
    return component ? sum + component.price * qty : sum
  }, 0)

  const descriptionLength = draft.description.trim().length
  const departmentMeta = DEPARTMENT_META[draft.department]

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={product ? `Edit ${product.name}` : 'Add a product'}
      description={
        product
          ? 'Update the details customers see on the storefront.'
          : 'New products go live in the shop as soon as you save them.'
      }
      size="xl"
    >
      <form noValidate onSubmit={onSubmit} className="space-y-6">
        <div>
          <label htmlFor="product-name" className="mb-1.5 block text-sm font-bold text-ink">
            Product name
          </label>
          <input
            id="product-name"
            type="text"
            placeholder="e.g. Nabs Cloud Clog"
            value={draft.name}
            onChange={(event) => set('name', event.target.value)}
            className="field-input h-12 w-full px-4 text-sm"
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'product-name-error' : undefined}
          />
          <ErrorText id="product-name-error" message={errors.name} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="product-department" className="mb-1.5 block text-sm font-bold text-ink">
              Department
            </label>
            <select
              id="product-department"
              value={draft.department}
              onChange={(event) => changeDepartment(event.target.value as Department)}
              className="field-input h-12 w-full px-3 text-sm"
            >
              {DEPARTMENTS.map((department) => (
                <option key={department} value={department}>
                  {DEPARTMENT_META[department].label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="product-subcategory" className="mb-1.5 block text-sm font-bold text-ink">
              Subcategory
            </label>
            <select
              id="product-subcategory"
              value={draft.subcategory}
              onChange={(event) => set('subcategory', event.target.value)}
              className="field-input h-12 w-full px-3 text-sm"
              aria-invalid={Boolean(errors.subcategory)}
            >
              {SUBCATEGORIES[draft.department].map((subcategory) => (
                <option key={subcategory} value={subcategory}>
                  {subcategory}
                </option>
              ))}
            </select>
            <ErrorText id="product-subcategory-error" message={errors.subcategory} />
          </div>
          <div>
            <label htmlFor="product-brand" className="mb-1.5 block text-sm font-bold text-ink">
              Brand
            </label>
            <select
              id="product-brand"
              value={draft.brand}
              onChange={(event) => set('brand', event.target.value as Brand)}
              className="field-input h-12 w-full px-3 text-sm"
            >
              {BRANDS.map((brand) => (
                <option key={brand} value={brand}>
                  {brand}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="product-gender" className="mb-1.5 block text-sm font-bold text-ink">
              Gender
            </label>
            <select
              id="product-gender"
              value={draft.gender}
              onChange={(event) => set('gender', event.target.value as Gender)}
              className="field-input h-12 w-full px-3 text-sm"
            >
              {GENDERS.map((gender) => (
                <option key={gender} value={gender}>
                  {GENDER_LABELS[gender]}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="product-price" className="mb-1.5 block text-sm font-bold text-ink">
              Price (₦)
            </label>
            <input
              id="product-price"
              type="number"
              inputMode="numeric"
              min={500}
              step={100}
              placeholder="18500"
              value={draft.price}
              onChange={(event) => set('price', event.target.value)}
              className="field-input h-12 w-full px-4 text-sm"
              aria-invalid={Boolean(errors.price)}
              aria-describedby={errors.price ? 'product-price-error' : undefined}
            />
            <ErrorText id="product-price-error" message={errors.price} />
          </div>
          <div>
            <label htmlFor="product-compare" className="mb-1.5 block text-sm font-bold text-ink">
              Compare-at price (₦)
            </label>
            <input
              id="product-compare"
              type="number"
              inputMode="numeric"
              min={500}
              step={100}
              placeholder="Optional"
              value={draft.compare_at_price}
              onChange={(event) => set('compare_at_price', event.target.value)}
              className="field-input h-12 w-full px-4 text-sm"
              aria-invalid={Boolean(errors.compare_at_price)}
              aria-describedby={errors.compare_at_price ? 'product-compare-error' : 'product-compare-hint'}
            />
            {errors.compare_at_price ? (
              <ErrorText id="product-compare-error" message={errors.compare_at_price} />
            ) : (
              <p id="product-compare-hint" className="mt-1.5 text-xs text-ink-soft">
                Shows a strikethrough price and saves badge.
              </p>
            )}
          </div>
          <div className="flex items-end">
            <label className="flex w-full cursor-pointer items-start justify-between gap-3 rounded-2xl border-2 border-pink-100 bg-cream px-4 py-3">
              <span>
                <span className="block text-sm font-bold text-ink">Featured</span>
                <span className="mt-0.5 block text-xs leading-relaxed text-ink-soft">
                  Pins it to Best sellers and top of the shop.
                </span>
              </span>
              <input
                type="checkbox"
                checked={draft.featured}
                onChange={(event) => set('featured', event.target.checked)}
                className="mt-0.5 size-5 shrink-0 accent-pink-500"
              />
            </label>
          </div>
        </div>

        <div>
          <label htmlFor="product-description" className="mb-1.5 block text-sm font-bold text-ink">
            Description
          </label>
          <textarea
            id="product-description"
            rows={4}
            placeholder="Tell customers how it fits, what it is made of and when to wear it."
            value={draft.description}
            onChange={(event) => set('description', event.target.value)}
            className="field-input w-full px-4 py-3 text-sm"
            aria-invalid={Boolean(errors.description)}
            aria-describedby={errors.description ? 'product-description-error' : 'product-description-hint'}
          />
          {errors.description ? (
            <ErrorText id="product-description-error" message={errors.description} />
          ) : (
            <p id="product-description-hint" className="mt-1.5 text-xs text-ink-soft">
              {descriptionLength}/700 characters. At least 20 characters.
            </p>
          )}
        </div>

        <label className="flex cursor-pointer items-start justify-between gap-4 rounded-2xl border-2 border-pink-100 bg-cream p-4">
          <span>
            <span className="block text-sm font-bold text-ink">Sell as a bundle</span>
            <span className="mt-0.5 block text-xs leading-relaxed text-ink-soft">
              Bundle two or more products at a discounted price. Stock is capped by the least
              abundant component and approval deducts stock from every component.
            </span>
          </span>
          <input
            type="checkbox"
            checked={draft.is_bundle}
            onChange={(event) => toggleBundle(event.target.checked)}
            className="mt-0.5 size-5 shrink-0 accent-pink-500"
          />
        </label>

        {draft.is_bundle ? (
          <fieldset className="rounded-3xl border-2 border-pink-100 bg-cream p-4">
            <legend className="px-1 text-sm font-bold text-ink">What is in the bundle?</legend>
            <div className="space-y-3">
              {draft.bundle_items.map((item, index) => {
                const error = errors[`bundle_${index}`]
                const component = productById(item.productId)
                return (
                  <div key={index}>
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                      <label htmlFor={`bundle-product-${index}`} className="sr-only">
                        Bundle product {index + 1}
                      </label>
                      <select
                        id={`bundle-product-${index}`}
                        value={item.productId}
                        onChange={(event) => updateBundleItem(index, { productId: event.target.value })}
                        className="field-input h-11 min-w-0 flex-1 px-3 text-sm"
                        aria-invalid={Boolean(error)}
                      >
                        <option value="">Choose a product…</option>
                        {allProducts
                          .filter((entry) => !entry.is_bundle && entry.id !== product?.id)
                          .map((entry) => (
                            <option key={entry.id} value={entry.id}>
                              {entry.name} — {DEPARTMENT_META[entry.department].label} —{' '}
                              {formatNaira(entry.price)}
                            </option>
                          ))}
                      </select>
                      <div className="flex items-center gap-2">
                        <label htmlFor={`bundle-qty-${index}`} className="text-xs font-bold text-ink-soft">
                          Qty
                        </label>
                        <input
                          id={`bundle-qty-${index}`}
                          type="number"
                          inputMode="numeric"
                          min={1}
                          max={9}
                          step={1}
                          value={item.qty}
                          onChange={(event) => updateBundleItem(index, { qty: event.target.value })}
                          className="field-input h-11 w-20 px-3 text-sm"
                          aria-invalid={Boolean(error)}
                        />
                        <button
                          type="button"
                          onClick={() => removeBundleItem(index)}
                          aria-label={`Remove bundle line ${index + 1}`}
                          className="grid size-11 place-items-center rounded-full border-2 border-pink-200 bg-white text-ink-soft transition hover:border-destructive/40 hover:bg-bad-bg hover:text-destructive"
                        >
                          <Trash2 className="size-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                    {error ? (
                      <p role="alert" className="mt-1.5 text-xs font-semibold text-destructive">
                        {error}
                      </p>
                    ) : component ? (
                      <p className="mt-1 text-xs text-ink-soft">
                        {component.name} · {component.stock} in stock
                      </p>
                    ) : null}
                  </div>
                )
              })}
            </div>
            {errors.bundle_items ? (
              <p role="alert" className="mt-2 text-xs font-semibold text-destructive">
                {errors.bundle_items}
              </p>
            ) : null}
            <button
              type="button"
              onClick={addBundleItem}
              className="btn-candy mt-3 inline-flex h-10 items-center gap-1.5 px-4 text-xs"
            >
              <Plus className="size-4" strokeWidth={3} aria-hidden="true" />
              Add another product
            </button>
            <dl className="mt-4 grid gap-2 border-t-2 border-dashed border-pink-200 pt-3 text-sm sm:grid-cols-3">
              <div>
                <dt className="text-xs font-semibold text-ink-soft">Bundle price</dt>
                <dd className="font-display text-lg font-bold text-ink">
                  {draft.price ? formatNaira(Number(draft.price)) : '—'}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold text-ink-soft">Bought separately</dt>
                <dd className="font-semibold text-ink">{formatNaira(bundleCompareValue)}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold text-ink-soft">Bundle stock (from components)</dt>
                <dd className="font-semibold text-ink">{bundleStockEstimate}</dd>
              </div>
            </dl>
          </fieldset>
        ) : (
          <>
            <fieldset>
              <legend className="text-sm font-bold text-ink">
                Colours <span className="font-semibold text-ink-soft">· each colour keeps its own stock</span>
              </legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {COLOR_CHOICES.map((color) => {
                  const active = draft.colors.includes(color)
                  return (
                    <button
                      key={color}
                      type="button"
                      onClick={() => toggleColor(color)}
                      aria-pressed={active}
                      className={cn(
                        'inline-flex h-10 items-center gap-2 rounded-full border-2 pl-2 pr-3.5 text-sm font-bold transition',
                        active
                          ? 'border-pink-500 bg-pink-50 text-ink shadow-[0_3px_0_#ffc9e1]'
                          : 'border-pink-200 bg-white text-ink-soft hover:bg-pink-50 hover:text-ink',
                      )}
                    >
                      <span
                        className="size-6 rounded-full border-2 border-white shadow-[0_0_0_1.5px_#ffd3e5]"
                        style={{
                          backgroundColor: colorHex(color),
                          backgroundImage:
                            color === 'Multicolor'
                              ? 'conic-gradient(#ff4f9a, #ffd166, #6ec6ff, #c7a6ff, #8fe3c0, #ff4f9a)'
                              : undefined,
                        }}
                        aria-hidden="true"
                      />
                      {color}
                    </button>
                  )
                })}
              </div>
              <ErrorText id="product-colors-error" message={errors.colors} />
            </fieldset>

            <fieldset>
              <legend className="text-sm font-bold text-ink">
                Size set for {departmentMeta.label}{' '}
                <span className="font-semibold text-ink-soft">· pick everything you stock</span>
              </legend>
              {sizeSets.map((set) => (
                <div key={set.label} className="mt-3">
                  <p className="text-xs font-semibold text-ink-soft">{set.label}</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {set.sizes.map((size) => {
                      const active = draft.sizes.includes(size)
                      return (
                        <button
                          key={size}
                          type="button"
                          onClick={() => toggleSize(size)}
                          aria-pressed={active}
                          className={cn(
                            'h-9 min-w-11 rounded-full border-2 px-3 text-sm font-bold transition',
                            active
                              ? 'border-pink-500 bg-pink-500 text-white shadow-[0_3px_0_#b81e61]'
                              : 'border-pink-200 bg-white text-ink hover:bg-pink-50',
                          )}
                        >
                          {size}
                        </button>
                      )
                    })}
                  </div>
                </div>
              ))}
              <ErrorText id="product-sizes-error" message={errors.sizes} />
            </fieldset>

            <fieldset>
              <legend className="text-sm font-bold text-ink">
                Variant stock{' '}
                <span className="font-semibold text-ink-soft">
                  · one count per colour and size · total {parsedTotalStock}
                </span>
              </legend>
              {draft.colors.length === 0 || draft.sizes.length === 0 ? (
                <p className="mt-2 rounded-2xl bg-cream px-4 py-3 text-sm text-ink-soft">
                  Pick at least one colour and one size to build the variant stock table.
                </p>
              ) : (
                <div className="mt-2 max-h-80 overflow-auto rounded-2xl border-2 border-pink-100">
                  <table className="w-full min-w-[420px] text-left text-sm">
                    <caption className="sr-only">Stock count for every colour and size variant</caption>
                    <thead className="sticky top-0 bg-cream text-[11px] uppercase tracking-wider text-ink-soft">
                      <tr>
                        <th scope="col" className="px-3 py-2.5 font-bold">Colour</th>
                        <th scope="col" className="px-3 py-2.5 font-bold">Size</th>
                        <th scope="col" className="px-3 py-2.5 font-bold">Stock</th>
                      </tr>
                    </thead>
                    <tbody>
                      {draft.colors.flatMap((color) =>
                        draft.sizes.map((size) => {
                          const key = variantKey(color, size)
                          const error = errors[`stock_${key}`]
                          return (
                            <tr key={key} className="border-t-2 border-pink-100">
                              <th scope="row" className="px-3 py-2 font-semibold text-ink">
                                <span className="inline-flex items-center gap-2">
                                  <span
                                    className="size-5 rounded-full border-2 border-white shadow-[0_0_0_1.5px_#ffd3e5]"
                                    style={{ backgroundColor: colorHex(color) }}
                                    aria-hidden="true"
                                  />
                                  {color}
                                </span>
                              </th>
                              <td className="px-3 py-2 text-ink-soft">{size}</td>
                              <td className="px-3 py-2">
                                <label htmlFor={`stock-${key}`} className="sr-only">
                                  Stock for {color}, size {size}
                                </label>
                                <input
                                  id={`stock-${key}`}
                                  type="number"
                                  inputMode="numeric"
                                  min={0}
                                  step={1}
                                  value={draft.stock[key] ?? '5'}
                                  onChange={(event) => setVariantStock(key, event.target.value)}
                                  className="field-input h-9 w-24 px-3 text-sm"
                                  aria-invalid={Boolean(error)}
                                />
                                {error ? (
                                  <p role="alert" className="mt-1 text-xs font-semibold text-destructive">
                                    {error}
                                  </p>
                                ) : null}
                              </td>
                            </tr>
                          )
                        }),
                      )}
                    </tbody>
                  </table>
                </div>
              )}
              <p className="mt-2 text-xs text-ink-soft">
                Set a variant to 0 and its size shows crossed out on the product page for that colour.
              </p>
            </fieldset>
          </>
        )}

        <fieldset>
          <legend className="text-sm font-bold text-ink">Product images</legend>
          <p className="mt-1 text-xs text-ink-soft">
            Up to {MAX_IMAGES} images. The first image is the main one on shop cards, the second is
            shown when a customer hovers. Uploads are resized to 1200px so the shop stays fast.
          </p>

          {draft.images.length > 0 ? (
            <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {draft.images.map((image, index) => (
                <li
                  key={`${index}-${image.slice(0, 48)}`}
                  className="relative overflow-hidden rounded-2xl border-2 border-pink-100 bg-cream"
                >
                  <img src={image} alt={`Product image ${index + 1}`} className="aspect-square w-full object-cover" />
                  {index === 0 ? (
                    <span className="absolute left-2 top-2 rounded-full bg-pink-500 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                      Main
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        applyImages([image, ...draft.images.filter((_, itemIndex) => itemIndex !== index)])
                      }
                      className="absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-full border-2 border-pink-200 bg-white px-2.5 py-1 text-[10px] font-bold text-ink transition hover:bg-pink-50"
                    >
                      <Star className="size-3" aria-hidden="true" />
                      Make main
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => applyImages(draft.images.filter((_, itemIndex) => itemIndex !== index))}
                    aria-label={`Remove image ${index + 1}`}
                    className="absolute right-2 top-2 grid size-8 place-items-center rounded-full border-2 border-white bg-ink/85 text-white transition hover:bg-ink"
                  >
                    <Trash2 className="size-3.5" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          ) : null}

          <div className="mt-3 flex flex-col gap-2.5 sm:flex-row">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={uploading || draft.images.length >= MAX_IMAGES}
              className="btn-candy inline-flex h-11 shrink-0 items-center justify-center gap-2 px-5 text-sm"
            >
              {uploading ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <Upload className="size-4" aria-hidden="true" />
              )}
              {uploading ? 'Processing images…' : 'Upload images'}
            </button>
            <div className="flex min-w-0 flex-1 gap-2">
              <label htmlFor="product-image-url" className="sr-only">
                Image URL
              </label>
              <input
                id="product-image-url"
                type="url"
                value={urlInput}
                onChange={(event) => setUrlInput(event.target.value)}
                placeholder="…or paste an image URL"
                className="field-input h-11 min-w-0 flex-1 px-4 text-sm"
              />
              <button
                type="button"
                onClick={addImageUrl}
                disabled={draft.images.length >= MAX_IMAGES}
                className="btn-candy inline-flex h-11 shrink-0 items-center gap-1.5 px-4 text-sm"
              >
                <Link2 className="size-4" aria-hidden="true" />
                Add
              </button>
            </div>
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            multiple
            className="sr-only"
            tabIndex={-1}
            aria-label="Upload product images"
            onChange={(event) => void handleFiles(event.target.files)}
          />
          <ErrorText id="product-images-error" message={errors.images} />
        </fieldset>

        <div className="flex flex-col-reverse gap-3 border-t-2 border-dashed border-pink-200 pt-4 sm:flex-row sm:justify-end">
          <button type="button" onClick={() => onOpenChange(false)} className="btn-candy h-12 px-6 text-sm">
            Cancel
          </button>
          <button type="submit" className="btn-pink inline-flex h-12 items-center justify-center px-7 text-sm">
            {product ? 'Save changes' : 'Add product'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
