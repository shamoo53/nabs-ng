'use client'

import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react'
import { animate, motion, useMotionValue, useMotionValueEvent, useReducedMotion } from 'motion/react'
import Link from 'next/link'
import { useEffect, useMemo, useRef, useState } from 'react'

import { ProductCard } from '@/components/product-card'
import { Reveal } from '@/components/reveal'
import { DEPARTMENT_META } from '@/lib/constants'
import { useDB } from '@/lib/store'

export function NewThisWeek() {
  const { products } = useDB()
  const reduce = useReducedMotion()
  const newest = useMemo(
    () =>
      [...products]
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
        .slice(0, 8),
    [products],
  )

  const viewportRef = useRef<HTMLDivElement>(null)
  const railRef = useRef<HTMLDivElement>(null)
  const x = useMotionValue(0)
  const [maxDrag, setMaxDrag] = useState(0)
  const [progress, setProgress] = useState(0)
  const [viewportWidth, setViewportWidth] = useState(0)
  const [railWidth, setRailWidth] = useState(0)

  useEffect(() => {
    const viewport = viewportRef.current
    const rail = railRef.current
    if (!viewport || !rail) return
    const measure = () => {
      const max = Math.max(0, rail.scrollWidth - viewport.clientWidth)
      setMaxDrag(max)
      setViewportWidth(viewport.clientWidth)
      setRailWidth(rail.scrollWidth)
      const current = x.get()
      if (current < -max) x.set(-max)
      if (current > 0) x.set(0)
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(viewport)
    observer.observe(rail)
    return () => observer.disconnect()
  }, [x, newest.length])

  useMotionValueEvent(x, 'change', (value) => {
    setProgress(maxDrag > 0 ? Math.min(1, Math.max(0, -value / maxDrag)) : 0)
  })

  const scrollByCard = (direction: 1 | -1) => {
    const viewport = viewportRef.current
    if (!viewport) return
    const step = Math.max(260, Math.round(viewport.clientWidth * 0.7))
    const target = Math.min(0, Math.max(-maxDrag, x.get() - direction * step))
    if (reduce) x.set(target)
    else animate(x, target, { type: 'spring', stiffness: 260, damping: 32 })
  }

  const thumbPct = railWidth > 0 ? Math.min(100, Math.max(14, (viewportWidth / railWidth) * 100)) : 100
  const thumbLeft = progress * (100 - thumbPct)

  if (newest.length === 0) return null

  return (
    <section className="bg-white py-14 md:py-20" aria-labelledby="new-heading">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <Reveal className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-display text-sm font-semibold uppercase tracking-[0.2em] text-pink-500">
              Just landed
            </p>
            <h2 id="new-heading" className="mt-2 text-3xl font-bold text-ink md:text-5xl">
              New this week
            </h2>
            <p className="mt-2 max-w-xl text-ink-soft">
              Fresh clogs, bags, kicks and socks — drag the row or use the arrows to browse.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollByCard(-1)}
              disabled={progress <= 0.01}
              aria-label="Scroll to previous products"
              className="grid size-11 place-items-center rounded-full border-2 border-pink-200 bg-white text-ink shadow-[0_4px_0_#ffc9e1] transition hover:bg-pink-50 active:translate-y-1 disabled:opacity-40 disabled:shadow-none disabled:active:translate-y-0"
            >
              <ChevronLeft className="size-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scrollByCard(1)}
              disabled={progress >= 0.99}
              aria-label="Scroll to next products"
              className="grid size-11 place-items-center rounded-full border-2 border-pink-200 bg-white text-ink shadow-[0_4px_0_#ffc9e1] transition hover:bg-pink-50 active:translate-y-1 disabled:opacity-40 disabled:shadow-none disabled:active:translate-y-0"
            >
              <ChevronRight className="size-5" aria-hidden="true" />
            </button>
            <Link href="/shop" className="btn-pink ml-1 inline-flex h-11 items-center gap-2 px-5 text-sm">
              Shop all
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </Reveal>

        <div ref={viewportRef} className="mt-8 overflow-hidden px-1 py-2">
          <motion.div
            ref={railRef}
            drag="x"
            dragConstraints={{ left: -maxDrag, right: 0 }}
            dragElastic={0.08}
            dragMomentum={false}
            style={{ x }}
            className="flex w-max gap-5"
          >
            {newest.map((product, index) => (
              <div key={product.id} className="w-[262px] shrink-0 sm:w-[296px]">
                <ProductCard product={product} priority={index < 2} />
              </div>
            ))}
          </motion.div>
        </div>

        <div
          className="relative mx-auto mt-5 h-2 w-full max-w-xs overflow-hidden rounded-full bg-pink-100"
          aria-hidden="true"
        >
          <div
            className="absolute inset-y-0 rounded-full bg-pink-500 transition-[left] duration-150"
            style={{ width: `${thumbPct}%`, left: `${thumbLeft}%` }}
          />
        </div>
        <p className="sr-only">
          Showing {newest.length} of the newest products across{' '}
          {Array.from(new Set(newest.map((product) => DEPARTMENT_META[product.department].label))).join(', ')}.
        </p>
      </div>
    </section>
  )
}
