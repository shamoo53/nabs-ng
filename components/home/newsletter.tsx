'use client'

import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { CircleAlert, CircleCheck, Send } from 'lucide-react'
import { useState } from 'react'

import { Reveal } from '@/components/reveal'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function Newsletter() {
  const reduce = useReducedMotion()
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<'idle' | 'error' | 'success'>('idle')

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    if (!EMAIL_RE.test(email.trim())) {
      setStatus('error')
      return
    }
    setStatus('success')
    setEmail('')
  }

  return (
    <section className="bg-cream pb-16 pt-4 md:pb-24" aria-labelledby="newsletter-heading">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <Reveal>
          <div className="pattern-pouch relative overflow-hidden rounded-[2.5rem] border-[3px] border-pink-200 px-5 py-10 shadow-[0_10px_0_-2px_#ffc9e1] md:px-12 md:py-14">
            <div className="relative grid gap-7 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
              <div>
                <p className="font-display text-sm font-semibold uppercase tracking-[0.2em] text-pink-600">
                  The Nabs list
                </p>
                <h2 id="newsletter-heading" className="mt-2 text-3xl font-bold text-ink md:text-4xl">
                  First dibs on restocks, new colours and charm drops
                </h2>
                <p className="mt-3 max-w-lg text-base leading-relaxed text-ink-soft">
                  One short email a week with what has just landed across clogs, bags, Skechers and
                  socks — plus early access when limited colours drop.
                </p>
              </div>

              <form onSubmit={submit} noValidate className="rounded-[2rem] border-2 border-pink-100 bg-white/90 p-4 backdrop-blur sm:p-5">
                <label htmlFor="newsletter-email" className="block text-sm font-bold text-ink">
                  Email address
                </label>
                <div className="mt-2 flex flex-col gap-3 sm:flex-row">
                  <input
                    id="newsletter-email"
                    type="email"
                    autoComplete="email"
                    inputMode="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value)
                      if (status !== 'idle') setStatus('idle')
                    }}
                    aria-invalid={status === 'error'}
                    aria-describedby="newsletter-message"
                    className="field-input h-12 min-w-0 flex-1 px-4 text-sm"
                  />
                  <button type="submit" className="btn-pink inline-flex h-12 shrink-0 items-center justify-center gap-2 px-5 text-sm">
                    <Send className="size-4" aria-hidden="true" />
                    Join the list
                  </button>
                </div>
                <div id="newsletter-message" aria-live="polite" className="mt-2 min-h-5 text-xs">
                  <AnimatePresence mode="wait" initial={false}>
                    {status === 'success' ? (
                      <motion.p
                        key="success"
                        initial={reduce ? { opacity: 0 } : { opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="flex items-center gap-1.5 font-semibold text-ok"
                      >
                        <CircleCheck className="size-4" aria-hidden="true" />
                        You are on the list. Watch your inbox for the next drop.
                      </motion.p>
                    ) : status === 'error' ? (
                      <motion.p
                        key="error"
                        initial={reduce ? { opacity: 0 } : { opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="flex items-center gap-1.5 font-semibold text-destructive"
                      >
                        <CircleAlert className="size-4" aria-hidden="true" />
                        Enter a valid email address, like you@example.com.
                      </motion.p>
                    ) : (
                      <motion.p key="hint" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-ink-soft">
                        One email a week. Unsubscribe whenever you like.
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>
              </form>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
