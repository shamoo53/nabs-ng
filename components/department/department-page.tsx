'use client'

import { ArrowRight, Flower2, Heart, MessageCircle, Sparkles, Star } from 'lucide-react'
import { motion, useReducedMotion, type Variants } from 'motion/react'
import Link from 'next/link'
import { useMemo } from 'react'

import { ProductCard } from '@/components/product-card'
import { Reveal } from '@/components/reveal'
import { isSoldOut } from '@/lib/catalog'
import { DEPARTMENTS, DEPARTMENT_META, SUBCATEGORIES } from '@/lib/constants'
import { formatNaira, whatsappLink } from '@/lib/format'
import { useDB } from '@/lib/store'
import type { Department } from '@/lib/types'
import { cn } from '@/lib/utils'

const ENTRANCE: Record<
  Department,
  { container: Variants; item: Variants; image: Variants }
> = {
  clogs: {
    container: { hidden: {}, show: { transition: { staggerChildren: 0.08, delayChildren: 0.04 } } },
    item: {
      hidden: { opacity: 0, y: 34, scale: 0.94 },
      show: {
        opacity: 1,
        y: 0,
        scale: 1,
        transition: { type: 'spring', stiffness: 420, damping: 14, mass: 0.7 },
      },
    },
    image: {
      hidden: { opacity: 0, scale: 0.86, rotate: -5 },
      show: {
        opacity: 1,
        scale: 1,
        rotate: 0,
        transition: { type: 'spring', stiffness: 300, damping: 13 },
      },
    },
  },
  bags: {
    container: { hidden: {}, show: { transition: { staggerChildren: 0.09, delayChildren: 0.05 } } },
    item: {
      hidden: { opacity: 0, y: 26, scale: 0.97 },
      show: {
        opacity: 1,
        y: 0,
        scale: 1,
        transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
      },
    },
    image: {
      hidden: { opacity: 0, y: 36, rotate: 3 },
      show: {
        opacity: 1,
        y: 0,
        rotate: 0,
        transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
      },
    },
  },
  skechers: {
    container: { hidden: {}, show: { transition: { staggerChildren: 0.05, delayChildren: 0.03 } } },
    item: {
      hidden: { opacity: 0, x: -48 },
      show: {
        opacity: 1,
        x: 0,
        transition: { type: 'tween', duration: 0.42, ease: [0.16, 1, 0.3, 1] },
      },
    },
    image: {
      hidden: { opacity: 0, x: 70, skewX: -6 },
      show: {
        opacity: 1,
        x: 0,
        skewX: 0,
        transition: { type: 'tween', duration: 0.5, ease: [0.16, 1, 0.3, 1] },
      },
    },
  },
  socks: {
    container: { hidden: {}, show: { transition: { staggerChildren: 0.07, delayChildren: 0.04 } } },
    item: {
      hidden: { opacity: 0, y: 24, rotate: -2 },
      show: {
        opacity: 1,
        y: 0,
        rotate: 0,
        transition: { type: 'spring', stiffness: 360, damping: 12 },
      },
    },
    image: {
      hidden: { opacity: 0, y: 30, rotate: 4 },
      show: {
        opacity: 1,
        y: 0,
        rotate: 0,
        transition: { type: 'spring', stiffness: 280, damping: 14 },
      },
    },
  },
}

const CHARMS = [
  { icon: Heart, className: 'left-[4%] top-[12%]', delay: 0 },
  { icon: Star, className: 'right-[6%] top-[18%]', delay: 0.5 },
  { icon: Flower2, className: 'left-[8%] bottom-[16%]', delay: 0.9 },
  { icon: Sparkles, className: 'right-[10%] bottom-[12%]', delay: 0.3 },
]

export function DepartmentPage({ department }: { department: Department }) {
  const { products, settings } = useDB()
  const reduce = useReducedMotion()
  const meta = DEPARTMENT_META[department]
  const entrance = ENTRANCE[department]

  const items = useMemo(
    () =>
      products
        .filter((product) => product.department === department)
        .sort(
          (a, b) =>
            Number(b.featured) - Number(a.featured) ||
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
        ),
    [products, department],
  )

  const inStock = items.filter((product) => !isSoldOut(product))
  const featured = items.filter((product) => product.featured).slice(0, 4)
  const shown = (featured.length ? featured : items).slice(0, 4)
  const subcategories = SUBCATEGORIES[department].filter((subcategory) =>
    items.some((product) => product.subcategory === subcategory),
  )
  const others = DEPARTMENTS.filter((entry) => entry !== department)
  const chatLink = whatsappLink(
    settings.whatsapp,
    `Hi Nabs_ng! I would like help choosing from the ${meta.label} department.`,
  )

  return (
    <div className="bg-cream">
      <section
        className={cn(
          'relative overflow-hidden border-b-2 border-pink-100',
          department === 'skechers' ? 'bg-white pattern-speed' : meta.banner,
        )}
      >
        {department === 'skechers' ? (
          <>
            <div
              aria-hidden="true"
              className="diag-bottom absolute inset-y-0 right-0 hidden w-1/2 bg-pink-600/10 lg:block"
            />
            <motion.span
              aria-hidden="true"
              initial={reduce ? undefined : { x: 120, opacity: 0 }}
              animate={reduce ? undefined : { x: 0, opacity: 1 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="absolute left-0 top-[22%] h-2 w-40 -skew-x-[30deg] bg-pink-600/25"
            />
            <motion.span
              aria-hidden="true"
              initial={reduce ? undefined : { x: 120, opacity: 0 }}
              animate={reduce ? undefined : { x: 0, opacity: 1 }}
              transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="absolute left-0 top-[30%] h-1.5 w-24 -skew-x-[30deg] bg-pink-500/30"
            />
          </>
        ) : null}

        {department === 'clogs'
          ? CHARMS.map((charm, index) => (
              <motion.span
                key={index}
                aria-hidden="true"
                animate={reduce ? undefined : { y: [0, -14, 0], rotate: [0, 8, 0] }}
                transition={{ duration: 4.5 + index * 0.4, repeat: Infinity, ease: 'easeInOut', delay: charm.delay }}
                className={cn(
                  'absolute z-10 hidden size-12 place-items-center rounded-full border-2 border-pink-200 bg-white text-pink-500 shadow-[0_5px_0_#ffc9e1] lg:grid',
                  charm.className,
                )}
              >
                <charm.icon className="size-5" strokeWidth={2.4} />
              </motion.span>
            ))
          : null}

        {department === 'bags' ? (
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 hidden justify-center gap-28 lg:flex">
            <span className="h-24 w-24 rounded-b-full border-4 border-t-0 border-pink-200" />
            <span className="h-32 w-32 rounded-b-full border-4 border-t-0 border-pink-200/80" />
          </div>
        ) : null}

        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 md:px-8 md:py-16 lg:grid-cols-[1.05fr_0.95fr]">
          <motion.div variants={entrance.container} initial="hidden" animate="show">
            <motion.p
              variants={entrance.item}
              className={cn(
                'sticker inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold uppercase tracking-wider',
                department === 'skechers'
                  ? 'bg-pink-600 text-white'
                  : department === 'bags'
                    ? 'rounded-full bg-white text-pink-700'
                    : 'bg-pink-100 text-pink-700',
              )}
            >
              <Sparkles className="size-4" aria-hidden="true" />
              Brand: {meta.brand}
            </motion.p>

            <motion.h1
              variants={entrance.item}
              className={cn(
                'mt-4 text-5xl font-bold leading-[0.95] md:text-7xl',
                department === 'skechers' ? 'text-ink' : 'text-ink',
              )}
            >
              {meta.label}
              <span className={department === 'skechers' ? 'text-pink-600' : 'text-pink-500'}>.</span>
            </motion.h1>

            <motion.p
              variants={entrance.item}
              className={cn(
                'mt-3 font-display text-2xl font-semibold',
                department === 'skechers' ? 'text-pink-600' : 'text-pink-700',
              )}
            >
              {meta.tagline}
            </motion.p>

            <motion.p variants={entrance.item} className="mt-4 max-w-xl text-base leading-relaxed text-ink-soft md:text-lg">
              {meta.blurb}
            </motion.p>

            <motion.div variants={entrance.item} className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                href={`/shop?department=${department}`}
                className="btn-pink inline-flex h-13 items-center gap-2 px-6 text-base"
              >
                Shop all {meta.label}
                <ArrowRight className="size-5" aria-hidden="true" />
              </Link>
              {department === 'clogs' ? (
                <Link
                  href="/shop?department=clogs&type=Jibbitz%20charms"
                  className="btn-candy inline-flex h-13 items-center px-6 text-sm"
                >
                  Customise your pair
                </Link>
              ) : (
                <a
                  href={chatLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-candy inline-flex h-13 items-center gap-2 px-6 text-sm"
                >
                  <MessageCircle className="size-4" aria-hidden="true" />
                  Ask about {meta.label}
                </a>
              )}
            </motion.div>

            <motion.p variants={entrance.item} className="mt-5 text-sm font-semibold text-ink-soft">
              {items.length} products · {inStock.length} ready to ship today
            </motion.p>
          </motion.div>

          <motion.div
            variants={entrance.image}
            initial="hidden"
            animate="show"
            className="relative mx-auto w-full max-w-md"
          >
            <div
              className={cn(
                department === 'bags'
                  ? 'pouch-shape bg-white p-3 shadow-[inset_0_4px_0_#fff0f6,0_14px_0_-2px_#ffc9e1]'
                  : department === 'skechers'
                    ? 'skew-x-[-4deg] rounded-[2rem] border-[5px] border-pink-600 bg-white p-2 shadow-[8px_10px_0_#ffe0ee]'
                    : department === 'socks'
                      ? 'rounded-[2.5rem] border-[6px] border-white bg-pink-100 p-2 shadow-[0_14px_0_-2px_#ffc9e1]'
                      : 'rounded-full bg-pink-100 p-3 shadow-[inset_0_6px_0_#fff,0_16px_0_-2px_#ffc9e1]',
              )}
            >
              <div
                className={cn(
                  'overflow-hidden bg-pink-50',
                  department === 'bags'
                    ? 'pouch-shape aspect-square'
                    : department === 'skechers'
                      ? 'aspect-[4/3] skew-x-[4deg] scale-[1.06] rounded-[1.4rem]'
                      : department === 'socks'
                        ? 'aspect-square rounded-[2rem]'
                        : 'aspect-square rounded-full',
                )}
              >
                <img
                  src={meta.heroImage}
                  alt={`${meta.label} at Nabs_ng`}
                  className="size-full object-cover"
                  loading="eager"
                  decoding="async"
                />
              </div>
            </div>

            <div className="sticker absolute -bottom-4 left-2 -rotate-3 rounded-2xl bg-white px-4 py-2.5 sm:left-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-ink-soft">
                {meta.brand} department
              </p>
              <p className="font-display text-xl font-bold leading-none text-ink">
                From {items.length ? formatNaira(Math.min(...items.map((item) => item.price))) : '—'}
              </p>
            </div>
          </motion.div>
        </div>

        {department === 'socks' ? (
          <svg
            aria-hidden="true"
            viewBox="0 0 1440 60"
            preserveAspectRatio="none"
            className="relative block h-10 w-full text-cream md:h-14"
          >
            <path
              fill="currentColor"
              d="M0 30c80-30 160-30 240 0s160 30 240 0 160-30 240 0 160 30 240 0 160-30 240 0 160 30 240 0v30H0z"
            />
          </svg>
        ) : null}
      </section>

      <div className="mx-auto max-w-7xl px-4 py-10 md:px-8 md:py-14">
        {department === 'clogs' ? (
          <Reveal className="mb-10">
            <div className="flex flex-col items-start gap-4 rounded-[2rem] border-[3px] border-pink-100 bg-white p-5 shadow-[0_8px_0_-2px_#ffe0ee] sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div className="flex items-start gap-3">
                <span className="grid size-12 shrink-0 place-items-center rounded-full bg-pink-100 text-pink-600">
                  <Sparkles className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="font-display text-xl font-semibold text-ink">Customise your pair</h2>
                  <p className="mt-0.5 text-sm text-ink-soft">
                    Jibbitz charms pop into every clog hole. Mix hearts, stars and flowers into your
                    own theme from ₦1,800.
                  </p>
                </div>
              </div>
              <Link
                href="/shop?department=clogs&type=Jibbitz%20charms"
                className="btn-pink inline-flex h-11 shrink-0 items-center gap-2 px-5 text-sm"
              >
                Shop Jibbitz charms
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </Reveal>
        ) : null}

        {subcategories.length > 0 ? (
          <Reveal className="mb-8">
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label={`${meta.label} types`}>
              <span className="mr-1 text-sm font-bold text-ink">Browse by type:</span>
              {subcategories.map((subcategory) => (
                <Link
                  key={subcategory}
                  href={`/shop?department=${department}&type=${encodeURIComponent(subcategory)}`}
                  className="inline-flex h-9 items-center rounded-full border-2 border-pink-200 bg-white px-3.5 text-sm font-semibold text-ink-soft transition hover:border-pink-300 hover:bg-pink-50 hover:text-ink"
                >
                  {subcategory}
                </Link>
              ))}
            </div>
          </Reveal>
        ) : null}

        <Reveal className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-display text-sm font-semibold uppercase tracking-[0.2em] text-pink-500">
              {meta.label} favourites
            </p>
            <h2 className="mt-2 text-3xl font-bold text-ink md:text-4xl">Start here</h2>
          </div>
          <Link
            href={`/shop?department=${department}`}
            className="btn-candy inline-flex h-11 w-fit items-center gap-2 px-5 text-sm"
          >
            View all {items.length} in the shop
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </Reveal>

        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {shown.map((product, index) => (
            <Reveal key={product.id} delay={index * 0.06} className="h-full">
              <ProductCard product={product} priority={index < 2} />
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-14">
          <h2 className="font-display text-2xl font-semibold text-ink">Keep exploring</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            {others.map((other) => {
              const otherMeta = DEPARTMENT_META[other]
              return (
                <Link
                  key={other}
                  href={`/departments/${other}`}
                  className="group relative flex h-36 items-end overflow-hidden rounded-[1.75rem] border-[3px] border-pink-100 bg-pink-50 p-4 focus-visible:outline-offset-4"
                >
                  <img
                    src={otherMeta.tileImage}
                    alt=""
                    loading="lazy"
                    className="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/30 to-transparent" />
                  <span className="relative">
                    <span className="block font-display text-2xl font-bold leading-none text-white">
                      {otherMeta.label}
                    </span>
                    <span className="mt-1 block text-xs font-semibold text-white/85">
                      {otherMeta.tagline}
                    </span>
                  </span>
                </Link>
              )
            })}
          </div>
        </Reveal>
      </div>
    </div>
  )
}
