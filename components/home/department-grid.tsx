'use client'

import { ArrowUpRight } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import Link from 'next/link'

import { Reveal } from '@/components/reveal'
import { departmentCounts } from '@/lib/catalog'
import { DEPARTMENTS, DEPARTMENT_META } from '@/lib/constants'
import { useDB } from '@/lib/store'

const TILT = [-0.8, 0.7, -0.6, 0.8]

export function DepartmentGrid() {
  const { products } = useDB()
  const reduce = useReducedMotion()
  const counts = departmentCounts(products)

  return (
    <section className="bg-white py-14 md:py-20">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <Reveal className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-display text-sm font-semibold uppercase tracking-[0.2em] text-pink-500">
              Find your fit
            </p>
            <h2 className="mt-2 max-w-xl text-3xl font-bold text-ink md:text-5xl">
              Four departments, one very comfy family
            </h2>
          </div>
          <Link href="/shop" className="btn-candy inline-flex h-11 w-fit items-center gap-2 px-5 text-sm">
            Shop everything
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
        </Reveal>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {DEPARTMENTS.map((department, index) => {
            const meta = DEPARTMENT_META[department]
            return (
              <Reveal key={department} delay={index * 0.06} className="h-full">
                <motion.div
                  whileHover={
                    reduce ? undefined : { y: -9, rotate: TILT[index], scale: 1.01 }
                  }
                  transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                  className="h-full"
                >
                  <Link
                    href={`/departments/${department}`}
                    className="group relative flex h-full min-h-[330px] flex-col justify-end overflow-hidden rounded-[2.25rem] border-[3px] border-pink-100 bg-pink-50 p-6 shadow-[0_10px_0_-2px_#ffe0ee] focus-visible:outline-offset-4"
                  >
                    <img
                      src={meta.tileImage}
                      alt=""
                      className="absolute inset-0 size-full object-cover transition-transform duration-500 ease-out group-hover:scale-110"
                      loading="lazy"
                      decoding="async"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/40 to-ink/0"
                    />

                    <span className="absolute left-4 top-4 rounded-full border-2 border-white/70 bg-white/90 px-3 py-1 text-xs font-bold text-ink">
                      {counts[department] ?? 0} items
                    </span>
                    <span className="absolute right-4 top-4 grid size-11 place-items-center rounded-full border-2 border-white/70 bg-white/15 text-white backdrop-blur-sm transition-transform duration-200 group-hover:rotate-45">
                      <ArrowUpRight className="size-5" aria-hidden="true" />
                    </span>

                    <div className="relative">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-white/80">
                        Brand: {meta.brand}
                      </p>
                      <h3 className="mt-1 font-display text-3xl font-bold leading-none text-white">
                        {meta.label}
                      </h3>
                      <p className="mt-1.5 text-sm font-semibold text-white/90">{meta.tagline}</p>
                      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-white/80">
                        {meta.blurb}
                      </p>
                    </div>
                  </Link>
                </motion.div>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}
