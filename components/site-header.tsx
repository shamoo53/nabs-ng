'use client'

import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ChevronDown, Menu, MessageCircle, ShoppingBag, Sparkles, X } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useMemo, useRef, useState } from 'react'

import { Logo } from '@/components/logo'
import { cartCount, openCart, useCart } from '@/lib/cart'
import { departmentCounts } from '@/lib/catalog'
import { DEPARTMENTS, DEPARTMENT_META, SUBCATEGORIES } from '@/lib/constants'
import { whatsappLink } from '@/lib/format'
import { useDB } from '@/lib/store'
import { cn } from '@/lib/utils'

const NAV = [
  { href: '/', label: 'Home' },
  { href: '/shop', label: 'Shop' },
  { href: '/orders', label: 'My orders' },
]

function isActive(pathname: string, href: string) {
  if (href === '/') return pathname === '/'
  if (href === '/shop') {
    return (
      pathname.startsWith('/shop') ||
      pathname.startsWith('/product') ||
      pathname.startsWith('/departments')
    )
  }
  return pathname.startsWith(href)
}

export function SiteHeader() {
  const pathname = usePathname()
  const { items } = useCart()
  const { settings, products } = useDB()
  const reduce = useReducedMotion()
  const count = cartCount(items)
  const [megaOpen, setMegaOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [bump, setBump] = useState(false)
  const prevCount = useRef(count)
  const bumpTimer = useRef<number | null>(null)
  const closeTimer = useRef<number | null>(null)
  const shopWrapRef = useRef<HTMLDivElement>(null)
  const shopButtonRef = useRef<HTMLButtonElement>(null)

  const counts = useMemo(() => departmentCounts(products), [products])

  const triggerBump = () => {
    setBump(true)
    if (bumpTimer.current) window.clearTimeout(bumpTimer.current)
    bumpTimer.current = window.setTimeout(() => setBump(false), 650)
  }

  useEffect(() => {
    if (count > prevCount.current) triggerBump()
    prevCount.current = count
  }, [count])

  useEffect(() => {
    const onBump = () => triggerBump()
    window.addEventListener('nabs:cart-bump', onBump)
    return () => {
      window.removeEventListener('nabs:cart-bump', onBump)
      if (bumpTimer.current) window.clearTimeout(bumpTimer.current)
    }
  }, [])

  useEffect(() => {
    setMenuOpen(false)
    setMegaOpen(false)
  }, [pathname])

  // Close the mega menu on Escape or a click outside the Shop trigger + panel.
  useEffect(() => {
    if (!megaOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMegaOpen(false)
        shopButtonRef.current?.focus()
      }
    }
    const onPointerDown = (event: PointerEvent) => {
      if (shopWrapRef.current && !shopWrapRef.current.contains(event.target as Node)) {
        setMegaOpen(false)
      }
    }
    document.addEventListener('keydown', onKeyDown)
    document.addEventListener('pointerdown', onPointerDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('pointerdown', onPointerDown)
    }
  }, [megaOpen])

  // Lock the page behind the full-screen mobile menu.
  useEffect(() => {
    if (!menuOpen) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previous
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [menuOpen])

  useEffect(
    () => () => {
      if (closeTimer.current) window.clearTimeout(closeTimer.current)
    },
    [],
  )

  const openMegaNow = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current)
    setMegaOpen(true)
  }

  const closeMegaSoon = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current)
    closeTimer.current = window.setTimeout(() => setMegaOpen(false), 140)
  }

  const chatLink = whatsappLink(
    settings.whatsapp,
    'Hi Nabs_ng! I would like to ask about an order.',
  )

  return (
    <>
      <div className="bg-pink-500 px-4 py-2 text-center text-[11px] font-semibold tracking-wide text-white sm:text-xs">
        <span className="inline-flex items-center gap-1.5">
          <Sparkles className="size-3.5" aria-hidden="true" />
          Bank transfer · upload your receipt · we confirm before dispatch
        </span>
      </div>

      <header className="sticky top-0 z-40 bg-white/70 px-3 pt-3 backdrop-blur-md sm:px-4">
        <div className="mx-auto max-w-7xl">
          <div className="flex items-center justify-between gap-3 rounded-full border-2 border-pink-100 bg-white/95 px-3 py-2 shadow-[0_6px_0_-2px_#ffe0ee,0_20px_34px_-26px_rgba(230,51,127,0.65)] sm:px-4">
            <Logo markClassName="size-8" className="shrink-0" />

            <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
              <Link
                href="/"
                aria-current={isActive(pathname, '/') ? 'page' : undefined}
                className={cn(
                  'rounded-full px-4 py-2 text-sm font-semibold transition-colors',
                  isActive(pathname, '/')
                    ? 'bg-pink-500 text-white shadow-[0_3px_0_#b81e61]'
                    : 'text-ink-soft hover:bg-pink-50 hover:text-ink',
                )}
              >
                Home
              </Link>

              <div
                ref={shopWrapRef}
                className="relative"
                onPointerEnter={openMegaNow}
                onPointerLeave={closeMegaSoon}
              >
                <button
                  ref={shopButtonRef}
                  type="button"
                  onClick={() => setMegaOpen((value) => !value)}
                  aria-expanded={megaOpen}
                  aria-controls="mega-menu"
                  aria-haspopup="true"
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition-colors',
                    isActive(pathname, '/shop')
                      ? 'bg-pink-500 text-white shadow-[0_3px_0_#b81e61]'
                      : 'text-ink-soft hover:bg-pink-50 hover:text-ink',
                  )}
                >
                  Shop
                  <ChevronDown
                    className={cn('size-4 transition-transform', megaOpen && 'rotate-180')}
                    aria-hidden="true"
                  />
                </button>

                <AnimatePresence>
                  {megaOpen ? (
                    <motion.div
                      id="mega-menu"
                      role="region"
                      aria-label="Shop departments"
                      initial={reduce ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.98 }}
                      transition={
                        reduce
                          ? { duration: 0.12 }
                          : { type: 'spring', stiffness: 360, damping: 26, mass: 0.7 }
                      }
                      className="absolute left-1/2 top-full z-50 w-[min(1040px,calc(100vw-2.5rem))] -translate-x-1/2 origin-top pt-4"
                    >
                      <MegaPanel counts={counts} onNavigate={() => setMegaOpen(false)} />
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </div>

              <Link
                href="/orders"
                aria-current={isActive(pathname, '/orders') ? 'page' : undefined}
                className={cn(
                  'rounded-full px-4 py-2 text-sm font-semibold transition-colors',
                  isActive(pathname, '/orders')
                    ? 'bg-pink-500 text-white shadow-[0_3px_0_#b81e61]'
                    : 'text-ink-soft hover:bg-pink-50 hover:text-ink',
                )}
              >
                My orders
              </Link>
            </nav>

            <div className="flex items-center gap-2">
              <a
                href={chatLink}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Chat with Nabs_ng on WhatsApp"
                className="hidden size-10 place-items-center rounded-full border-2 border-pink-200 bg-white text-ink shadow-[0_3px_0_#ffc9e1] transition hover:bg-pink-50 active:translate-y-1 sm:grid"
              >
                <MessageCircle className="size-5" aria-hidden="true" />
              </a>

              <Link
                href="/shop"
                className="btn-candy hidden h-10 items-center px-4 text-sm xl:inline-flex"
              >
                Shop all
              </Link>

              <button
                type="button"
                onClick={openCart}
                data-cart-anchor
                aria-label={`Open bag, ${count} item${count === 1 ? '' : 's'}`}
                className="relative grid size-10 place-items-center rounded-full border-2 border-pink-200 bg-white text-ink shadow-[0_3px_0_#ffc9e1] transition hover:bg-pink-50 active:translate-y-1"
              >
                <ShoppingBag className="size-5" aria-hidden="true" />
                <AnimatePresence>
                  {count > 0 ? (
                    <motion.span
                      key="cart-count"
                      initial={{ scale: 0.4, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.4, opacity: 0 }}
                      className={cn(
                        'absolute -right-1.5 -top-1.5 grid h-6 min-w-6 place-items-center rounded-full border-2 border-white bg-pink-500 px-1 text-xs font-bold text-white',
                        bump && 'animate-badge-bounce',
                      )}
                    >
                      {count}
                    </motion.span>
                  ) : null}
                </AnimatePresence>
              </button>

              <button
                type="button"
                onClick={() => setMenuOpen(true)}
                aria-label="Open menu"
                aria-expanded={menuOpen}
                aria-controls="mobile-nav"
                className="grid size-10 place-items-center rounded-full border-2 border-pink-200 bg-white text-ink shadow-[0_3px_0_#ffc9e1] transition hover:bg-pink-50 active:translate-y-1 lg:hidden"
              >
                <Menu className="size-5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen ? (
          <motion.div
            id="mobile-nav"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0.1 : 0.22 }}
            className="fixed inset-0 z-[80] flex flex-col overflow-y-auto bg-white lg:hidden"
          >
            <div className="pointer-events-none absolute inset-x-0 top-0 h-40 pattern-holes opacity-70" aria-hidden="true" />

            <div className="relative flex items-center justify-between px-4 py-4">
              <Logo />
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close menu"
                className="grid size-11 place-items-center rounded-full border-2 border-pink-200 bg-white text-ink shadow-[0_4px_0_#ffc9e1] transition active:translate-y-1"
              >
                <X className="size-5" aria-hidden="true" />
              </button>
            </div>

            <motion.nav
              aria-label="Mobile"
              initial="hidden"
              animate="show"
              variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06, delayChildren: 0.04 } } }}
              className="relative flex-1 px-4 pb-8"
            >
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-pink-600">Departments</p>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {DEPARTMENTS.map((department) => {
                  const meta = DEPARTMENT_META[department]
                  return (
                    <motion.div
                      key={department}
                      variants={{
                        hidden: reduce ? { opacity: 0 } : { opacity: 0, y: 22 },
                        show: {
                          opacity: 1,
                          y: 0,
                          transition: reduce
                            ? { duration: 0.15 }
                            : { type: 'spring', stiffness: 320, damping: 24 },
                        },
                      }}
                    >
                      <Link
                        href={`/departments/${department}`}
                        onClick={() => setMenuOpen(false)}
                        className="group relative flex min-h-36 items-end overflow-hidden rounded-[2rem] border-[3px] border-pink-100 bg-pink-50 p-4 shadow-[0_8px_0_-2px_#ffe0ee] focus-visible:outline-offset-4"
                      >
                        <img
                          src={meta.tileImage}
                          alt=""
                          className="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-105"
                          loading="lazy"
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/35 to-transparent"
                        />
                        <div className="relative">
                          <p className="font-display text-2xl font-bold leading-none text-white">
                            {meta.label}
                          </p>
                          <p className="mt-1 text-xs font-semibold text-white/85">
                            {meta.tagline} · {counts[department] ?? 0} items
                          </p>
                        </div>
                      </Link>
                    </motion.div>
                  )
                })}
              </div>

              <motion.div
                variants={{
                  hidden: { opacity: 0 },
                  show: { opacity: 1, transition: { duration: 0.2 } },
                }}
                className="mt-5 grid gap-2"
              >
                {[...NAV, { href: '/admin', label: 'Admin' }].map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    aria-current={isActive(pathname, item.href) ? 'page' : undefined}
                    className={cn(
                      'flex items-center justify-between rounded-2xl border-2 px-4 py-3 font-display text-lg font-semibold transition-colors',
                      isActive(pathname, item.href)
                        ? 'border-pink-500 bg-pink-500 text-white'
                        : 'border-pink-100 bg-white text-ink hover:bg-pink-50',
                    )}
                  >
                    {item.label}
                  </Link>
                ))}
              </motion.div>

              <a
                href={chatLink}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-pink mt-4 flex h-12 items-center justify-center gap-2 text-sm"
              >
                <MessageCircle className="size-4" aria-hidden="true" />
                Chat with us on WhatsApp
              </a>
            </motion.nav>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  )
}

function MegaPanel({
  counts,
  onNavigate,
}: {
  counts: Record<string, number>
  onNavigate: () => void
}) {
  return (
    <div className="rounded-[2.25rem] border-[3px] border-pink-100 bg-white p-4 shadow-[0_10px_0_-2px_#ffe0ee,0_36px_70px_-30px_rgba(42,18,32,0.45)] sm:p-5">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {DEPARTMENTS.map((department) => {
          const meta = DEPARTMENT_META[department]
          return (
            <Link
              key={department}
              href={`/departments/${department}`}
              onClick={onNavigate}
              className="group relative flex h-40 flex-col justify-end overflow-hidden rounded-[1.75rem] border-2 border-pink-100 bg-pink-50 p-4 focus-visible:outline-offset-4"
            >
              <img
                src={meta.tileImage}
                alt=""
                className="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-105"
                loading="lazy"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-ink/88 via-ink/30 to-ink/0"
              />
              <span className="absolute right-3 top-3 rounded-full border-2 border-white/70 bg-white/90 px-2.5 py-0.5 text-[11px] font-bold text-ink">
                {counts[department] ?? 0} items
              </span>
              <div className="relative">
                <p className="font-display text-2xl font-bold leading-none text-white">
                  {meta.label}
                </p>
                <p className="mt-1 text-xs font-semibold leading-relaxed text-white/90">
                  {meta.tagline}
                </p>
              </div>
            </Link>
          )
        })}
      </div>

      <div className="mt-4 grid gap-3 rounded-[1.5rem] bg-cream p-4 sm:grid-cols-2 lg:grid-cols-4">
        {DEPARTMENTS.map((department) => (
          <div key={department}>
            <p className="text-[11px] font-bold uppercase tracking-wider text-pink-600">
              {DEPARTMENT_META[department].label} types
            </p>
            <ul className="mt-2 space-y-1">
              {SUBCATEGORIES[department].slice(0, 6).map((subcategory) => (
                <li key={subcategory}>
                  <Link
                    href={`/shop?department=${department}&type=${encodeURIComponent(subcategory)}`}
                    onClick={onNavigate}
                    className="text-sm font-semibold text-ink-soft transition hover:text-pink-600"
                  >
                    {subcategory === 'Jibbitz charms' ? 'Jibbitz charms — customise your pair' : subcategory}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 px-1 pb-1">
        <p className="text-xs text-ink-soft">
          Free size exchange within 3 days · nationwide delivery
        </p>
        <Link
          href="/shop"
          onClick={onNavigate}
          className="text-sm font-bold text-pink-600 transition hover:text-pink-700"
        >
          Shop everything →
        </Link>
      </div>
    </div>
  )
}
