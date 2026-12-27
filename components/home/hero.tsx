'use client'

import { ArrowRight, Flower2, Heart, MessageCircle, ShieldCheck, Sparkles, Star, Truck } from 'lucide-react'
import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react'
import Link from 'next/link'
import { Fragment, type MouseEvent } from 'react'

const HEADLINE_ONE = ['Step', 'into', 'your']
const HEADLINE_TWO = ['comfy', 'era.']

const CHARMS = [
  { icon: Heart, className: 'left-1/2 top-[-3%] -translate-x-1/2' },
  { icon: Flower2, className: 'right-[-4%] top-1/2 -translate-y-1/2' },
  { icon: Star, className: 'bottom-[-3%] left-1/2 -translate-x-1/2' },
  { icon: Sparkles, className: 'left-[-4%] top-1/2 -translate-y-1/2' },
]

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
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] as const } },
}

export function Hero() {
  const reduce = useReducedMotion()
  const rotateX = useSpring(0, { stiffness: 140, damping: 16 })
  const rotateY = useSpring(0, { stiffness: 140, damping: 16 })

  const handleMove = (event: MouseEvent<HTMLDivElement>) => {
    if (reduce) return
    const rect = event.currentTarget.getBoundingClientRect()
    const px = (event.clientX - rect.left) / rect.width - 0.5
    const py = (event.clientY - rect.top) / rect.height - 0.5
    rotateY.set(px * 16)
    rotateX.set(-py * 12)
  }

  const handleLeave = () => {
    rotateX.set(0)
    rotateY.set(0)
  }

  return (
    <section className="relative overflow-hidden bg-white">
      <div aria-hidden="true" className="clog-holes absolute inset-y-0 right-0 hidden w-1/2 lg:block" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 pb-12 pt-10 md:px-8 md:pb-20 md:pt-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-6">
        <motion.div variants={container} initial="hidden" animate="show" className="relative z-10">
          <motion.p
            variants={word}
            className="sticker inline-flex -rotate-2 items-center gap-2 rounded-full bg-pink-100 px-4 py-2 text-xs font-bold uppercase tracking-wider text-pink-700"
          >
            <Sparkles className="size-4 text-pink-500" aria-hidden="true" />
            Made for Naija weather
          </motion.p>

          <h1 className="mt-5 font-display text-5xl font-bold leading-[0.95] tracking-tight text-ink sm:text-6xl lg:text-7xl">
            <span className="block">
              {HEADLINE_ONE.map((item) => (
                <Fragment key={item}>
                  <motion.span variants={word} className="inline-block">
                    {item}
                  </motion.span>{' '}
                </Fragment>
              ))}
            </span>
            <span className="mt-1 block text-pink-500">
              {HEADLINE_TWO.map((item) => (
                <Fragment key={item}>
                  <motion.span variants={word} className="inline-block">
                    {item}
                  </motion.span>{' '}
                </Fragment>
              ))}
            </span>
          </h1>

          <motion.p variants={word} className="mt-6 max-w-xl text-base leading-relaxed text-ink-soft md:text-lg">
            Soft foam clogs, cushioned slides and sweet little charms — in colours that look like
            you. Pick your pair, pay by transfer, upload your receipt, and we confirm it before it
            leaves us.
          </motion.p>

          <motion.div variants={word} className="mt-8 flex flex-wrap items-center gap-4">
            <Link href="/shop" className="btn-pink inline-flex h-14 items-center gap-2 px-7 text-base">
              Shop the collection
              <ArrowRight className="size-5" aria-hidden="true" />
            </Link>
            <Link href="/#how-it-works" className="btn-candy inline-flex h-14 items-center px-7 text-base">
              How it works
            </Link>
          </motion.div>

          <motion.ul variants={word} className="mt-8 flex flex-wrap gap-x-6 gap-y-3">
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

        <div
          className="relative z-10 mx-auto w-full max-w-[520px]"
          onMouseMove={handleMove}
          onMouseLeave={handleLeave}
        >
          <motion.div
            initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.9, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            style={{ rotateX, rotateY, transformPerspective: 1000 }}
            className="relative"
          >
            <div className="rounded-full bg-pink-100 p-3 shadow-[inset_0_6px_0_#fff,0_18px_0_-2px_#ffc9e1] md:p-4">
              <div className="overflow-hidden rounded-full border-[6px] border-white bg-pink-100 shadow-soft">
                <motion.img
                  src="/images/hero-clog.png"
                  alt="Pink Nabs_ng clog decorated with a heart, a flower and a star charm"
                  className="aspect-square w-full object-cover"
                  animate={reduce ? undefined : { y: [0, -14, 0], rotate: [0, -1.5, 0] }}
                  transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
                />
              </div>
            </div>

            {!reduce ? (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-[-6%]"
              >
                <motion.div
                  className="absolute inset-0"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
                >
                  {CHARMS.map((charm, index) => (
                    <motion.span
                      key={index}
                      className={`absolute grid size-12 place-items-center rounded-full border-2 border-pink-200 bg-white text-pink-500 shadow-[0_5px_0_#ffc9e1] md:size-14 ${charm.className}`}
                      animate={{ rotate: -360 }}
                      transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
                    >
                      <charm.icon className="size-5 md:size-6" strokeWidth={2.4} />
                    </motion.span>
                  ))}
                </motion.div>
              </div>
            ) : null}

            <div className="sticker absolute -bottom-3 left-0 -rotate-6 rounded-2xl bg-white px-4 py-2.5 md:-left-8">
              <p className="text-[11px] font-bold uppercase tracking-wider text-ink-soft">Charms from</p>
              <p className="font-display text-2xl font-bold leading-none text-pink-600">₦1,800</p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
