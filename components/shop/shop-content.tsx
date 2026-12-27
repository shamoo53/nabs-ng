'use client'

import { Dialog } from '@base-ui/react/dialog'
import { Search, ShoppingBag, SlidersHorizontal, X } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useMemo, useState } from 'react'

import { ProductCard } from '@/components/product-card'
import { Reveal } from '@/components/reveal'
import { isSoldOut, productSearchText } from '@/lib/catalog'
import {
  ADULT_SIZES,
  BAG_SIZES,
  BRANDS,
  COLOR_CHOICES,
  DEPARTMENTS,
  DEPARTMENT_FILTERS,
  DEPARTMENT_META,
  KID_SIZES,
  ONE_SIZE,
  SOCK_SIZES,
  SUBCATEGORIES,
  colorHex,
  isDepartment,
} from '@/lib/constants'
import { formatNaira } from '@/lib/format'
import { useDB } from '@/lib/store'
import type { Department, Product } from '@/lib/types'
import { cn } from '@/lib/utils'

type DepartmentFilter = Department | 'all'
type SortKey = 'featured' | 'newest' | 'price-asc' | 'price-desc' | 'name' | 'best'

const SORTS: { value: SortKey; label: string }[] = [
  { value: 'featured', label: 'Featured first' },
  { value: 'newest', label: 'Newest arrivals' },
  { value: 'best', label: 'Best selling' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'name', label: 'Name: A to Z' },
]

const CANONICAL_SIZES = Array.from(
  new Set([...ADULT_SIZES, ...KID_SIZES, ...SOCK_SIZES, ...BAG_SIZES, ...ONE_SIZE]),
)

interface Filters {
  brand: string[]
  size: string
  color: string
  attrs: Record<string, string>
  maxPrice: number | null
  inStockOnly: boolean
}

const EMPTY_FILTERS: Filters = {
  brand: [],
  size: '',
  color: '',
  attrs: {},
  maxPrice: null,
  inStockOnly: false,
}

function activeFilterCount(filters: Filters) {
  return (
    filters.brand.length +
    (filters.size ? 1 : 0) +
    (filters.color ? 1 : 0) +
    Object.values(filters.attrs).filter(Boolean).length +
    (filters.inStockOnly ? 1 : 0) +
    (filters.maxPrice !== null ? 1 : 0)
  )
}

function chipClass(active: boolean) {
  return cn(
    'inline-flex h-9 items-center rounded-full border-2 px-3.5 text-sm font-semibold transition',
    active
      ? 'border-pink-500 bg-pink-500 text-white shadow-[0_3px_0_#b81e61]'
      : 'border-pink-200 bg-white text-ink-soft hover:bg-pink-50 hover:text-ink',
  )
}

interface FiltersPanelProps {
  department: DepartmentFilter
  filters: Filters
  onChange: (next: Filters) => void
  sizeOptions: string[]
  colorOptions: string[]
  brandOptions: string[]
  priceBounds: { min: number; max: number }
  onClear: () => void
  showClear: boolean
}

function FiltersPanel({
  department,
  filters,
  onChange,
  sizeOptions,
  colorOptions,
  brandOptions,
  priceBounds,
  onClear,
  showClear,
}: FiltersPanelProps) {
  const attrDefs = department === 'all' ? [] : DEPARTMENT_FILTERS[department]
  const maxPrice = filters.maxPrice ?? priceBounds.max

  const toggleBrand = (brand: string) => {
    onChange({
      ...filters,
      brand: filters.brand.includes(brand)
        ? filters.brand.filter((value) => value !== brand)
        : [...filters.brand, brand],
    })
  }

  return (
    <div className="space-y-6">
      {showClear ? (
        <button
          type="button"
          onClick={onClear}
          className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-sm font-bold text-pink-600 transition hover:bg-pink-50"
        >
          <X className="size-4" aria-hidden="true" />
          Clear all filters
        </button>
      ) : null}

      <fieldset>
        <legend className="text-sm font-bold text-ink">Brand</legend>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {brandOptions.map((brand) => {
            const active = filters.brand.includes(brand)
            return (
              <button
                key={brand}
                type="button"
                onClick={() => toggleBrand(brand)}
                aria-pressed={active}
                className={chipClass(active)}
              >
                {brand}
              </button>
            )
          })}
        </div>
      </fieldset>

      {attrDefs.map((def) => (
        <fieldset key={def.key}>
          <legend className="text-sm font-bold text-ink">{def.label}</legend>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {def.options.map((option) => {
              const active = filters.attrs[def.key] === option
              return (
                <button
                  key={option}
                  type="button"
                  aria-pressed={active}
                  onClick={() =>
                    onChange({
                      ...filters,
                      attrs: { ...filters.attrs, [def.key]: active ? '' : option },
                    })
                  }
                  className={chipClass(active)}
                >
                  {option}
                </button>
              )
            })}
          </div>
        </fieldset>
      ))}

      {attrDefs.length === 0 ? (
        <p className="rounded-2xl border-2 border-dashed border-pink-200 bg-cream px-3.5 py-3 text-xs leading-relaxed text-ink-soft">
          Pick a department tab above to unlock its own filters — style and heel height for clogs,
          capacity and strap type for bags, and more.
        </p>
      ) : null}

      <fieldset>
        <legend className="text-sm font-bold text-ink">Size</legend>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {sizeOptions.map((size) => {
            const active = filters.size === size
            return (
              <button
                key={size}
                type="button"
                aria-pressed={active}
                onClick={() => onChange({ ...filters, size: active ? '' : size })}
                className={chipClass(active)}
              >
                {size === 'One size' ? 'One size' : size}
              </button>
            )
          })}
        </div>
      </fieldset>

      <fieldset>
        <legend className="text-sm font-bold text-ink">
          Colour
          {filters.color ? (
            <span className="ml-1.5 font-semibold text-ink-soft">· {filters.color}</span>
          ) : null}
        </legend>
        <div className="mt-2.5 flex flex-wrap gap-2.5" role="group" aria-label="Filter by colour">
          {colorOptions.map((color) => {
            const active = filters.color === color
            return (
              <button
                key={color}
                type="button"
                aria-pressed={active}
                aria-label={`Filter by ${color}`}
                title={color}
                onClick={() => onChange({ ...filters, color: active ? '' : color })}
                className={cn(
                  'size-8 rounded-full border-2 transition-transform hover:scale-110',
                  active
                    ? 'border-pink-500 ring-2 ring-pink-300 ring-offset-2 ring-offset-white'
                    : 'border-white shadow-[0_0_0_1.5px_#ffd3e5]',
                )}
                style={{
                  backgroundColor: colorHex(color),
                  backgroundImage:
                    color === 'Multicolor'
                      ? 'conic-gradient(#ff4f9a, #ffd166, #6ec6ff, #c7a6ff, #8fe3c0, #ff4f9a)'
                      : undefined,
                }}
              >
                <span className="sr-only">{color}</span>
              </button>
            )
          })}
        </div>
      </fieldset>

      <fieldset>
        <legend className="flex w-full items-center justify-between gap-2 text-sm font-bold text-ink">
          <span>Price</span>
          <span className="font-semibold text-ink-soft">Up to {formatNaira(maxPrice)}</span>
        </legend>
        <input
          type="range"
          min={priceBounds.min}
          max={priceBounds.max}
          step={500}
          value={maxPrice}
          onChange={(event) => {
            const value = Number(event.target.value)
            onChange({
              ...filters,
              maxPrice: value >= priceBounds.max ? null : value,
            })
          }}
          aria-label="Maximum price"
          aria-valuetext={formatNaira(maxPrice)}
          className="mt-3 h-2 w-full cursor-pointer appearance-none rounded-full accent-pink-500"
        />
        <div className="mt-1 flex justify-between text-[11px] font-semibold text-ink-soft">
          <span>{formatNaira(priceBounds.min)}</span>
          <span>{formatNaira(priceBounds.max)}</span>
        </div>
      </fieldset>

      <label className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl border-2 border-pink-100 bg-cream px-4 py-3">
        <span>
          <span className="block text-sm font-bold text-ink">In stock only</span>
          <span className="block text-xs text-ink-soft">Hide anything that has sold out.</span>
        </span>
        <input
          type="checkbox"
          checked={filters.inStockOnly}
          onChange={(event) => onChange({ ...filters, inStockOnly: event.target.checked })}
          className="size-5 shrink-0 accent-pink-500"
        />
      </label>
    </div>
  )
}

export function ShopContent() {
  const { products, orders } = useDB()
  const router = useRouter()
  const searchParams = useSearchParams()
  const reduce = useReducedMotion()

  const paramDepartment = searchParams.get('department') ?? ''
  const paramType = searchParams.get('type') ?? ''
  const paramQuery = searchParams.get('q') ?? ''

  const [department, setDepartment] = useState<DepartmentFilter>(
    isDepartment(paramDepartment) ? paramDepartment : 'all',
  )
  const [type, setType] = useState(paramType)
  const [query, setQuery] = useState(paramQuery)
  const [sort, setSort] = useState<SortKey>('featured')
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS)
  const [drawerOpen, setDrawerOpen] = useState(false)

  useEffect(() => {
    const nextDepartment: DepartmentFilter = isDepartment(paramDepartment) ? paramDepartment : 'all'
    setDepartment(nextDepartment)
    const allowedTypes = nextDepartment === 'all' ? [] : SUBCATEGORIES[nextDepartment]
    setType(allowedTypes.includes(paramType) ? paramType : '')
    setQuery(paramQuery)
  }, [paramDepartment, paramType, paramQuery])

  const meta = department === 'all' ? null : DEPARTMENT_META[department]

  const soldByProduct = useMemo(() => {
    const map: Record<string, number> = {}
    for (const order of orders) {
      if (order.status !== 'paid') continue
      for (const item of order.items) {
        map[item.product_id] = (map[item.product_id] ?? 0) + item.qty
      }
    }
    return map
  }, [orders])

  const updateUrl = (nextDepartment: DepartmentFilter, nextType: string, nextQuery: string) => {
    const params = new URLSearchParams()
    if (nextDepartment !== 'all') params.set('department', nextDepartment)
    if (nextType) params.set('type', nextType)
    if (nextQuery.trim()) params.set('q', nextQuery.trim())
    const qs = params.toString()
    router.replace(qs ? `/shop?${qs}` : '/shop', { scroll: false })
  }

  const chooseDepartment = (next: DepartmentFilter) => {
    setDepartment(next)
    setType('')
    setFilters(EMPTY_FILTERS)
    setDrawerOpen(false)
    updateUrl(next, '', query)
  }

  const chooseType = (next: string) => {
    setType(next)
    updateUrl(department, next, query)
  }

  const submitSearch = (event: React.FormEvent) => {
    event.preventDefault()
    updateUrl(department, type, query)
  }

  const clearAll = () => {
    setDepartment('all')
    setType('')
    setQuery('')
    setSort('featured')
    setFilters(EMPTY_FILTERS)
    router.replace('/shop', { scroll: false })
  }

  // Products inside the active department, used to compute filter options and price bounds.
  const departmentProducts = useMemo(
    () =>
      products.filter(
        (product) => department === 'all' || product.department === department,
      ),
    [products, department],
  )

  const priceBounds = useMemo(() => {
    const pool = departmentProducts.length ? departmentProducts : products
    if (!pool.length) return { min: 0, max: 100000 }
    const min = Math.floor(Math.min(...pool.map((product) => product.price)) / 500) * 500
    const max = Math.ceil(Math.max(...pool.map((product) => product.price)) / 500) * 500
    return { min, max: max > min ? max : min + 500 }
  }, [departmentProducts, products])

  const sizeOptions = useMemo(() => {
    const present = new Set<string>()
    for (const product of departmentProducts) {
      for (const size of product.sizes) present.add(size)
    }
    const ordered = CANONICAL_SIZES.filter((size) => present.has(size))
    return ordered.length ? ordered : Array.from(present)
  }, [departmentProducts])

  const colorOptions = useMemo(
    () => COLOR_CHOICES.filter((color) => departmentProducts.some((p) => p.colors.includes(color))),
    [departmentProducts],
  )

  const brandOptions = useMemo(
    () => BRANDS.filter((brand) => departmentProducts.some((product) => product.brand === brand)),
    [departmentProducts],
  )

  const typeOptions = department === 'all' ? [] : SUBCATEGORIES[department].filter((subcategory) =>
    departmentProducts.some((product) => product.subcategory === subcategory),
  )

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = products.filter((product: Product) => {
      if (department !== 'all' && product.department !== department) return false
      if (type && product.subcategory !== type) return false
      if (filters.brand.length && !filters.brand.includes(product.brand)) return false
      if (filters.size && !product.sizes.includes(filters.size)) return false
      if (filters.color && !product.colors.includes(filters.color)) return false
      for (const [key, value] of Object.entries(filters.attrs)) {
        if (value && product.attributes[key] !== value) return false
      }
      if (filters.inStockOnly && isSoldOut(product)) return false
      if (filters.maxPrice !== null && product.price > filters.maxPrice) return false
      if (q && !productSearchText(product).includes(q)) return false
      return true
    })

    return [...list].sort((a, b) => {
      if (sort === 'price-asc') return a.price - b.price
      if (sort === 'price-desc') return b.price - a.price
      if (sort === 'name') return a.name.localeCompare(b.name)
      if (sort === 'newest') {
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      }
      if (sort === 'best') {
        return (
          (soldByProduct[b.id] ?? 0) - (soldByProduct[a.id] ?? 0) ||
          Number(b.featured) - Number(a.featured)
        )
      }
      return Number(b.featured) - Number(a.featured) || b.stock - a.stock
    })
  }, [products, department, type, filters, query, sort, soldByProduct])

  const filterCount = activeFilterCount(filters)
  const filtersActive =
    filterCount > 0 || type !== '' || query.trim().length > 0 || sort !== 'featured'
  const panelProps: FiltersPanelProps = {
    department,
    filters,
    onChange: setFilters,
    sizeOptions,
    colorOptions,
    brandOptions,
    priceBounds,
    onClear: () => setFilters(EMPTY_FILTERS),
    showClear: filterCount > 0,
  }

  const resultsLabel =
    department === 'all'
      ? 'All departments'
      : `${meta?.label}${type ? ` · ${type}` : ''}`

  return (
    <div className="bg-cream">
      <motion.section
        key={department}
        initial={reduce ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className={cn(
          'border-b-2 border-pink-100',
          meta ? meta.banner : 'bg-cream pattern-pouch',
        )}
      >
        <div className="mx-auto max-w-7xl px-4 py-10 md:px-8 md:py-14">
          <p
            className={cn(
              'font-display text-sm font-semibold uppercase tracking-[0.2em]',
              department === 'skechers' ? 'text-pink-600' : 'text-pink-500',
            )}
          >
            {meta ? `Brand: ${meta.brand} · ${meta.tagline}` : 'Shop Nabs_ng'}
          </p>
          <h1 className="mt-2 max-w-2xl text-4xl font-bold text-ink md:text-5xl">
            {meta ? meta.label : 'Everything in one place'}
          </h1>
          <p className="mt-3 max-w-2xl text-ink-soft">
            {meta
              ? meta.blurb
              : 'Browse all four departments — clogs, bags, Skechers and socks. Pick a tab to unlock department filters, or search a colour, size or style.'}
          </p>
        </div>
      </motion.section>

      <div className="mx-auto max-w-7xl px-4 py-8 md:px-8 md:py-10">
        <div
          role="tablist"
          aria-label="Shop by department"
          className="no-scrollbar -mx-1 flex gap-1 overflow-x-auto border-b-2 border-pink-100 px-1"
        >
          {(['all', ...DEPARTMENTS] as const).map((key) => {
            const active = department === key
            return (
              <button
                key={key}
                id={`shop-tab-${key}`}
                type="button"
                role="tab"
                aria-selected={active}
                aria-controls="shop-results"
                onClick={() => chooseDepartment(key)}
                className={cn(
                  'relative shrink-0 px-4 pb-3 pt-2 text-sm font-bold transition-colors',
                  active ? 'text-pink-600' : 'text-ink-soft hover:text-ink',
                )}
              >
                {key === 'all' ? 'All' : DEPARTMENT_META[key].label}
                {active ? (
                  <motion.span
                    layoutId="shop-dept-underline"
                    className="absolute inset-x-2 bottom-0 h-1 rounded-full bg-pink-500"
                    transition={
                      reduce ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 34 }
                    }
                  />
                ) : null}
              </button>
            )
          })}
        </div>

        {typeOptions.length > 0 ? (
          <div className="mt-4 flex flex-wrap items-center gap-2" role="group" aria-label="Filter by type">
            <button
              type="button"
              aria-pressed={type === ''}
              onClick={() => chooseType('')}
              className={chipClass(type === '')}
            >
              All types
            </button>
            {typeOptions.map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={type === option}
                onClick={() => chooseType(type === option ? '' : option)}
                className={chipClass(type === option)}
              >
                {option}
              </button>
            ))}
          </div>
        ) : null}

        <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <form onSubmit={submitSearch} className="relative lg:w-80" role="search">
            <label htmlFor="shop-search" className="sr-only">
              Search products
            </label>
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-soft"
              aria-hidden="true"
            />
            <input
              id="shop-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search clogs, bags, socks…"
              className="field-input h-12 w-full pl-10 pr-10 text-sm"
            />
            {query ? (
              <button
                type="button"
                onClick={() => {
                  setQuery('')
                  updateUrl(department, type, '')
                }}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-full text-ink-soft transition hover:bg-pink-50 hover:text-ink"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            ) : null}
          </form>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="btn-candy inline-flex h-12 items-center gap-2 px-5 text-sm lg:hidden"
              aria-label={`Open filters${filterCount ? `, ${filterCount} active` : ''}`}
            >
              <SlidersHorizontal className="size-4" aria-hidden="true" />
              Filters
              {filterCount ? (
                <span className="grid h-5 min-w-5 place-items-center rounded-full bg-pink-500 px-1 text-[11px] font-bold text-white">
                  {filterCount}
                </span>
              ) : null}
            </button>

            <div>
              <label htmlFor="shop-sort" className="sr-only">
                Sort products
              </label>
              <select
                id="shop-sort"
                value={sort}
                onChange={(event) => setSort(event.target.value as SortKey)}
                className="field-input h-12 w-full px-3 text-sm font-semibold text-ink sm:w-52"
              >
                {SORTS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="mt-6 grid gap-8 lg:grid-cols-[260px_1fr]">
          <aside
            aria-label="Filters"
            className="hidden self-start rounded-4xl border-[3px] border-pink-100 bg-white p-5 shadow-[inset_0_2px_0_#fff,0_8px_0_-2px_#ffe0ee] lg:sticky lg:top-28 lg:block"
          >
            <FiltersPanel {...panelProps} />
          </aside>

          <div
            id="shop-results"
            role="tabpanel"
            aria-labelledby={`shop-tab-${department}`}
            aria-live="polite"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-dashed border-pink-200 pb-4">
              <p className="text-sm font-semibold text-ink">
                {filtered.length} {filtered.length === 1 ? 'product' : 'products'}
                <span className="text-ink-soft"> · {resultsLabel}</span>
              </p>
              {filtersActive ? (
                <button
                  type="button"
                  onClick={clearAll}
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold text-pink-600 transition hover:bg-pink-50"
                >
                  <X className="size-4" aria-hidden="true" />
                  Clear filters
                </button>
              ) : null}
            </div>

            {filtered.length === 0 ? (
              <div className="mt-8 flex flex-col items-center gap-4 rounded-4xl border-[3px] border-dashed border-pink-200 bg-white px-6 py-16 text-center">
                <span className="grid size-16 place-items-center rounded-full bg-pink-50 text-pink-400">
                  <ShoppingBag className="size-7" aria-hidden="true" />
                </span>
                <h2 className="text-2xl font-bold text-ink">No matches yet</h2>
                <p className="max-w-md text-sm text-ink-soft">
                  We could not find a product for those filters. Try a different colour or size, or
                  clear the filters to see everything.
                </p>
                <button type="button" onClick={clearAll} className="btn-pink h-11 px-6 text-sm">
                  Show all products
                </button>
              </div>
            ) : (
              <motion.div
                key={`${department}-${type}`}
                initial={reduce ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3"
              >
                {filtered.map((product, index) => (
                  <Reveal key={product.id} delay={Math.min(index, 6) * 0.04} className="h-full">
                    <ProductCard product={product} priority={index < 4} />
                  </Reveal>
                ))}
              </motion.div>
            )}
          </div>
        </div>
      </div>

      <Dialog.Root open={drawerOpen} onOpenChange={setDrawerOpen}>
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-[60] bg-ink/45 backdrop-blur-[2px] duration-200 animate-in fade-in-0 lg:hidden" />
          <Dialog.Popup className="fixed inset-y-0 left-0 z-[61] flex w-full max-w-sm flex-col border-r-[3px] border-pink-100 bg-white shadow-[24px_0_60px_-30px_rgba(42,18,32,0.55)] duration-300 animate-in slide-in-from-left lg:hidden">
            <header className="flex items-center justify-between gap-3 border-b-2 border-pink-100 px-5 py-4">
              <div>
                <Dialog.Title className="font-display text-2xl font-semibold text-ink">
                  Filters
                </Dialog.Title>
                <Dialog.Description className="text-sm text-ink-soft">
                  Narrow down {meta ? meta.label.toLowerCase() : 'all products'}.
                </Dialog.Description>
              </div>
              <Dialog.Close
                aria-label="Close filters"
                className="grid size-10 place-items-center rounded-full border-2 border-pink-200 bg-white text-ink transition hover:bg-pink-50"
              >
                <X className="size-5" aria-hidden="true" />
              </Dialog.Close>
            </header>
            <div className="flex-1 overflow-y-auto px-5 py-5">
              <FiltersPanel {...panelProps} />
            </div>
            <footer className="border-t-2 border-pink-100 bg-cream px-5 py-4">
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="btn-pink flex h-12 w-full items-center justify-center text-sm"
              >
                Show {filtered.length} {filtered.length === 1 ? 'product' : 'products'}
              </button>
            </footer>
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  )
}
