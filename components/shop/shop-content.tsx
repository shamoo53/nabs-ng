'use client'

import { Search, ShoppingBag, X } from 'lucide-react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useMemo, useState } from 'react'

import { ProductCard } from '@/components/product-card'
import { Reveal } from '@/components/reveal'
import { CATEGORIES } from '@/lib/constants'
import { useDB } from '@/lib/store'
import type { Category } from '@/lib/types'
import { cn } from '@/lib/utils'

type SortKey = 'featured' | 'price-asc' | 'price-desc' | 'name'

const SORTS: { value: SortKey; label: string }[] = [
  { value: 'featured', label: 'Featured first' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'name', label: 'Name: A to Z' },
]

function isCategory(value: string): value is Category {
  return (CATEGORIES as string[]).includes(value)
}

export function ShopContent() {
  const { products } = useDB()
  const router = useRouter()
  const searchParams = useSearchParams()
  const paramCategory = searchParams.get('category') ?? ''
  const paramQuery = searchParams.get('q') ?? ''

  const [category, setCategory] = useState<string>(isCategory(paramCategory) ? paramCategory : 'All')
  const [query, setQuery] = useState(paramQuery)
  const [sort, setSort] = useState<SortKey>('featured')

  useEffect(() => {
    setCategory(isCategory(paramCategory) ? paramCategory : 'All')
    setQuery(paramQuery)
  }, [paramCategory, paramQuery])

  const updateUrl = (nextCategory: string, nextQuery: string) => {
    const params = new URLSearchParams()
    if (nextCategory !== 'All') params.set('category', nextCategory)
    if (nextQuery.trim()) params.set('q', nextQuery.trim())
    const qs = params.toString()
    router.replace(qs ? `/shop?${qs}` : '/shop', { scroll: false })
  }

  const chooseCategory = (next: string) => {
    setCategory(next)
    updateUrl(next, query)
  }

  const submitSearch = (event: React.FormEvent) => {
    event.preventDefault()
    updateUrl(category, query)
  }

  const clearFilters = () => {
    setCategory('All')
    setQuery('')
    setSort('featured')
    router.replace('/shop', { scroll: false })
  }

  const filtersActive = category !== 'All' || query.trim().length > 0 || sort !== 'featured'

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = products.filter((product) => {
      const matchesCategory = category === 'All' || product.category === category
      const matchesQuery =
        !q ||
        [product.name, product.category, product.description, ...product.colors, ...product.sizes].some(
          (value) => value.toLowerCase().includes(q),
        )
      return matchesCategory && matchesQuery
    })
    return [...list].sort((a, b) => {
      if (sort === 'price-asc') return a.price - b.price
      if (sort === 'price-desc') return b.price - a.price
      if (sort === 'name') return a.name.localeCompare(b.name)
      return Number(b.featured) - Number(a.featured) || b.stock - a.stock
    })
  }, [products, category, query, sort])

  return (
    <div className="bg-cream">
      <div className="clog-holes border-b-2 border-pink-100">
        <div className="mx-auto max-w-7xl px-4 py-10 md:px-8 md:py-14">
          <p className="font-display text-sm font-semibold uppercase tracking-[0.2em] text-pink-500">
            Shop Nabs_ng
          </p>
          <h1 className="mt-2 max-w-2xl text-4xl font-bold text-ink md:text-5xl">
            Find your next favourite pair
          </h1>
          <p className="mt-3 max-w-2xl text-ink-soft">
            Clogs, slides, sandals, tiny clogs and charms. Filter by collection, search a colour,
            or just scroll until something pink calls your name.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 md:px-8 md:py-10">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
            <div
              className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 py-1"
              role="group"
              aria-label="Filter by collection"
            >
              {['All', ...CATEGORIES].map((item) => {
                const active = category === item
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => chooseCategory(item)}
                    aria-pressed={active}
                    className={cn(
                      'h-11 shrink-0 rounded-full border-2 px-4 text-sm font-semibold transition',
                      active
                        ? 'border-pink-500 bg-pink-500 text-white shadow-[0_4px_0_#b81e61]'
                        : 'border-pink-200 bg-white text-ink-soft hover:bg-pink-50 hover:text-ink',
                    )}
                  >
                    {item}
                  </button>
                )
              })}
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <form onSubmit={submitSearch} className="relative" role="search">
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
                  placeholder="Search clogs, slides, colours…"
                  className="field-input h-12 w-full pl-10 pr-10 text-sm sm:w-72"
                />
                {query ? (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('')
                      updateUrl(category, '')
                    }}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-full text-ink-soft transition hover:bg-pink-50 hover:text-ink"
                  >
                    <X className="size-4" aria-hidden="true" />
                  </button>
                ) : null}
              </form>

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

          <div className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-dashed border-pink-200 pt-4">
            <p className="text-sm font-semibold text-ink" aria-live="polite">
              {filtered.length} {filtered.length === 1 ? 'product' : 'products'}
              {category !== 'All' ? <span className="text-ink-soft"> in {category}</span> : null}
            </p>
            {filtersActive ? (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold text-pink-600 transition hover:bg-pink-50"
              >
                <X className="size-4" aria-hidden="true" />
                Clear filters
              </button>
            ) : null}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="mt-10 flex flex-col items-center gap-4 rounded-4xl border-[3px] border-dashed border-pink-200 bg-white px-6 py-16 text-center">
            <span className="grid size-16 place-items-center rounded-full bg-pink-50 text-pink-400">
              <ShoppingBag className="size-7" aria-hidden="true" />
            </span>
            <h2 className="text-2xl font-bold text-ink">No matches yet</h2>
            <p className="max-w-md text-sm text-ink-soft">
              We could not find a product for that search. Try a different colour, a shorter word,
              or clear the filters to see everything.
            </p>
            <button type="button" onClick={clearFilters} className="btn-pink h-11 px-6 text-sm">
              Show all products
            </button>
          </div>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((product, index) => (
              <Reveal key={product.id} delay={Math.min(index, 6) * 0.05} className="h-full">
                <ProductCard product={product} priority={index < 4} />
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
