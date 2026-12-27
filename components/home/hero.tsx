'use client'

import { ArrowRight, MessageCircle, ShieldCheck, Sparkles, Truck } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import Link from 'next/link'
import { useEffect, useState } from 'react'

import { DEPARTMENTS, DEPARTMENT_META } from '@/lib/constants'
import { cn } from '@/lib/utils'

const SLIDES = DEPARTMENTS.map((department) => ({
  department,
  word: DEPARTMENT_META[department].heroWord,
  label: DEPARTMENT_META[department].label,
  tagline: DEPARTMENT_META[department].tagline,
  image: DEPARTMENT_META[department].heroImage,
}))

const TRUST = [
  { icon: Truck, label: 'Nationwide delivery' },
  { icon: ShieldCheck, label: 'Confirmed before dispatch' },
  { icon: MessageCircle, label: 'A real human on WhatsApp' },
]

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07, delayChildren: 0.05 } },
}

const word = {
  hidden: { opacity: 0, y: 26 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] as const } },
}

export function Hero() {
  const reduce = useReducedMotion()
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (reduce || paused) return
    const timer = window.setInterval(() => {
      setIndex((value) => (value + 1) % SLIDES.length)
    }, 2900)
    return () => window.clearInterval(timer)
  }, [reduce, paused])

  return (
    <section
      className="relative overflow-hidden bg-white"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div
        aria-hidden="true"
        className="pattern-holes absolute inset-y-0 right-0 hidden w-1/2 opacity-70 lg:block"
      />

      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 pb-12 pt-10 md:px-8 md:pb-20 md:pt-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8">
        <motion.div variants={container} initial="hidden" animate="show" className="relative z-10">
          <motion.p
            variants={word}
            className="sticker inline-flex -rotate-2 items-center gap-2 rounded-full bg-pink-100 px-4 py-2 text-xs font-bold uppercase tracking-wider text-pink-700"
          >
            <Sparkles className="size-4 text-pink-500" aria-hidden="true" />
            Four departments. One very pink obsession.
          </motion.p>

          <h1 className="mt-5 font-display text-5xl font-bold leading-[0.98] tracking-tight text-ink sm:text-6xl lg:text-7xl">
            <span className="block">Step into your</span>
            <span className="relative mt-1 inline-grid overflow-hidden pb-1 align-bottom text-pink-500">
              {SLIDES.map((slide, slideIndex) => (
                <motion.span
                  key={slide.department}
                  className="col-start-1 row-start-1 inline-block"
                  initial={false}
                  animate={
                    slideIndex === index
                      ? { y: '0%', opacity: 1 }
                      : { y: slideIndex < index ? '-108%' : '108%', opacity: 0 }
                  }
                  transition={
                    reduce
                      ? { duration: 0 }
                      : { type: 'spring', stiffness: 380, damping: 32, mass: 0.8 }
                  }
                >
                  {slide.word}.
                </motion.span>
              ))}
            </span>
          </h1>

          <motion.p variants={word} className="mt-6 max-w-xl text-base leading-relaxed text-ink-soft md:text-lg">
            Clogs, bags, Skechers and socks — all in colours that look like you. Pick your pieces,
            pay by transfer, upload your receipt, and we confirm it before it leaves us.
          </motion.p>

          <motion.div variants={word} className="mt-7 flex flex-wrap items-center gap-4">
            <Link href="/shop" className="btn-pink inline-flex h-14 items-center gap-2 px-7 text-base">
              Shop all departments
              <ArrowRight className="size-5" aria-hidden="true" />
            </Link>
            <Link href="/#how-it-works" className="btn-candy inline-flex h-14 items-center px-7 text-base">
              How it works
            </Link>
          </motion.div>

          <motion.div
            variants={word}
            className="mt-7 flex flex-wrap items-center gap-2"
            role="group"
            aria-label="Hero department"
          >
            {SLIDES.map((slide, slideIndex) => (
              <button
                key={slide.department}
                type="button"
                onClick={() => setIndex(slideIndex)}
                aria-pressed={slideIndex === index}
                className={cn(
                  'h-9 rounded-full border-2 px-4 text-sm font-bold transition',
                  slideIndex === index
                    ? 'border-pink-500 bg-pink-500 text-white shadow-[0_3px_0_#b81e61]'
                    : 'border-pink-200 bg-white text-ink-soft hover:bg-pink-50 hover:text-ink',
                )}
              >
                {slide.label}
              </button>
            ))}
          </motion.div>

          <motion.ul variants={word} className="mt-7 flex flex-wrap gap-x-6 gap-y-3">
            {TRUST.map((item) => (
              <li key={item.label} className="flex items-center gap-2 text-sm font-semibold text-ink">
                <span className="grid size-8 place-items-center rounded-full border-2 border-pink-100 bg-pink-50 text-pink-600">
                  <item.icon className="size-4" strokeWidth={2.4} aria-hidden="true" />
                </span>
                {item.label}
              </li>
            ))}
          </motion.ul>
        </motion.div>

        <div className="relative z-10 mx-auto w-full max-w-[500px]">
          <motion.div
            initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="relative"
          >
            <div className="rounded-[2.75rem] bg-pink-100 p-3 shadow-[inset_0_6px_0_#fff,0_18px_0_-2px_#ffc9e1] md:p-4">
              <div className="relative aspect-square overflow-hidden rounded-[2.25rem] border-[6px] border-white bg-pink-50 shadow-soft">
                {SLIDES.map((slide, slideIndex) => (
                  <motion.img
                    key={slide.department}
                    src={slide.image}
                    alt={`${slide.label} from Nabs_ng`}
                    className="absolute inset-0 size-full object-cover"
                    loading={slideIndex === 0 ? 'eager' : 'lazy'}
                    decoding="async"
                    initial={false}
                    animate={{
                      opacity: slideIndex === index ? 1 : 0,
                      scale: slideIndex === index ? 1 : 1.06,
                    }}
                    transition={{ duration: reduce ? 0 : 0.65, ease: 'easeOut' }}
                  />
                ))}
              </div>
            </div>

            <div className="sticker absolute -bottom-4 left-3 right-3 flex items-center justify-between gap-3 rounded-3xl bg-white px-4 py-3 sm:left-6 sm:right-6">
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-wider text-ink-soft">
                  {SLIDES[index].tagline}
                </p>
                <p className="font-display text-2xl font-bold leading-none text-ink">
                  {SLIDES[index].label}
                </p>
              </div>
              <Link
                href={`/departments/${SLIDES[index].department}`}
                className="btn-pink inline-flex h-11 shrink-0 items-center gap-1.5 px-4 text-sm"
              >
                Explore
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
