'use client'

import { ArrowRight } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import Link from 'next/link'
import { useMemo, useState } from 'react'

import { ProductCard } from '@/components/product-card'
import { Reveal } from '@/components/reveal'
import { isSoldOut } from '@/lib/catalog'
import { DEPARTMENTS, DEPARTMENT_META } from '@/lib/constants'
import { useDB } from '@/lib/store'
import type { Department } from '@/lib/types'
import { cn } from '@/lib/utils'

export function BestSellers() {
  const { products, orders } = useDB()
  const reduce = useReducedMotion()
  const [active, setActive] = useState<Department>('clogs')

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

  const picksByDepartment = useMemo(() => {
    const result = {} as Record<Department, typeof products>
    for (const department of DEPARTMENTS) {
      result[department] = products
        .filter(
          (product) =>
            product.department === department && !product.is_bundle && !isSoldOut(product),
        )
        .sort(
          (a, b) =>
            (soldByProduct[b.id] ?? 0) - (soldByProduct[a.id] ?? 0) ||
            Number(b.featured) - Number(a.featured) ||
            b.stock - a.stock,
        )
        .slice(0, 4)
    }
    return result
  }, [products, soldByProduct])

  const picks = picksByDepartment[active]

  return (
    <section className="bg-cream py-14 md:py-20" aria-labelledby="best-sellers-heading">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <Reveal className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-display text-sm font-semibold uppercase tracking-[0.2em] text-pink-500">
              Fan favourites
            </p>
            <h2 id="best-sellers-heading" className="mt-2 text-3xl font-bold text-ink md:text-5xl">
              Best sellers
            </h2>
          </div>
          <Link
            href={`/shop?department=${active}`}
            className="btn-pink inline-flex h-11 w-fit items-center gap-2 px-5 text-sm"
          >
            Shop {DEPARTMENT_META[active].label}
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </Reveal>

        <div
          role="tablist"
          aria-label="Best sellers by department"
          className="mt-7 inline-flex flex-wrap gap-1 rounded-full border-2 border-pink-100 bg-white p-1 shadow-[0_4px_0_#ffe0ee]"
        >
          {DEPARTMENTS.map((department) => {
            const selected = department === active
            return (
              <button
                key={department}
                id={`best-seller-tab-${department}`}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls={`best-seller-panel-${department}`}
                onClick={() => setActive(department)}
                className={cn(
                  'relative h-10 rounded-full px-4 text-sm font-bold transition-colors sm:px-5',
                  selected ? 'text-white' : 'text-ink-soft hover:text-ink',
                )}
              >
                {selected ? (
                  <motion.span
                    layoutId="best-seller-pill"
                    className="absolute inset-0 rounded-full bg-pink-500 shadow-[0_3px_0_#b81e61]"
                    transition={
                      reduce ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 32 }
                    }
                  />
                ) : null}
                <span className="relative">{DEPARTMENT_META[department].label}</span>
              </button>
            )
          })}
        </div>

        <div
          id={`best-seller-panel-${active}`}
          role="tabpanel"
          aria-labelledby={`best-seller-tab-${active}`}
          className="mt-7"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={active}
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: -10 }}
              transition={{ duration: reduce ? 0.12 : 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4"
            >
              {picks.map((product) => (
                <div key={product.id} className="h-full">
                  <ProductCard product={product} />
                </div>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}
