'use client'

import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useState } from 'react'

const KEY = 'nabs_ng:preloader-seen'

export function Preloader() {
  const reduce = useReducedMotion()
  const [show, setShow] = useState(false)

  useEffect(() => {
    let seen = true
    try {
      seen = sessionStorage.getItem(KEY) === '1'
      if (!seen) sessionStorage.setItem(KEY, '1')
    } catch {
      return
    }
    if (seen) return
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    setShow(true)
    const timer = window.setTimeout(() => setShow(false), prefersReduced ? 450 : 1600)
    return () => window.clearTimeout(timer)
  }, [])

  return (
    <AnimatePresence>
      {show ? (
        <motion.div
          key="preloader"
          role="status"
          aria-label="Loading Nabs_ng"
          className="clog-holes fixed inset-0 z-[100] flex flex-col items-center justify-center gap-6 bg-white"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.4, ease: 'easeOut' } }}
        >
          <div className="relative grid size-44 place-items-center rounded-full bg-pink-100 shadow-[inset_0_4px_0_#fff,0_14px_0_-2px_#ffc9e1] md:size-52">
            <span className="absolute -left-4 top-6 size-6 rounded-full bg-pink-300" aria-hidden />
            <span className="absolute -right-3 bottom-10 size-4 rounded-full bg-pink-500" aria-hidden />
            <motion.img
              src="/images/hero-clog.png"
              alt=""
              className="size-36 rounded-full object-cover md:size-44"
              initial={reduce ? { opacity: 0 } : { y: -240, scale: 0.6, opacity: 0, rotate: -14 }}
              animate={
                reduce
                  ? { opacity: 1 }
                  : { y: [-240, 0, -26, 0], scale: [0.6, 1, 0.96, 1], rotate: [-14, 0, 4, 0], opacity: 1 }
              }
              transition={
                reduce ? { duration: 0.2 } : { duration: 1.25, times: [0, 0.45, 0.75, 1], ease: 'easeOut' }
              }
            />
          </div>
          <motion.p
            className="font-display text-3xl font-bold text-ink"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: reduce ? 0 : 0.35, duration: 0.35 }}
          >
            Nabs<span className="text-pink-500">_</span>ng
          </motion.p>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
