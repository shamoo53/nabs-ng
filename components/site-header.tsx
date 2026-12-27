'use client'

import { AnimatePresence, motion } from 'motion/react'
import { MessageCircle, Menu, ShoppingBag, Sparkles, X } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'

import { Logo } from '@/components/logo'
import { cartCount, openCart, useCart } from '@/lib/cart'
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
  if (href === '/shop') return pathname.startsWith('/shop') || pathname.startsWith('/product')
  return pathname.startsWith(href)
}

export function SiteHeader() {
  const pathname = usePathname()
  const { items } = useCart()
  const { settings } = useDB()
  const count = cartCount(items)
  const [menuOpen, setMenuOpen] = useState(false)
  const [bump, setBump] = useState(false)
  const prevCount = useRef(count)
  const bumpTimer = useRef<number | null>(null)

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
  }, [pathname])

  const chatLink = whatsappLink(
    settings.whatsapp,
    'Hi Nabs_ng! I would like to ask about a pair of clogs.',
  )

  return (
    <>
      <div className="bg-pink-500 px-4 py-2 text-center text-[11px] font-semibold tracking-wide text-white sm:text-xs">
        <span className="inline-flex items-center gap-1.5">
          <Sparkles className="size-3.5" aria-hidden="true" />
          Bank transfer · upload your receipt · we confirm before dispatch
        </span>
      </div>

      <header className="sticky top-0 z-40 border-b-2 border-pink-100 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-3 px-4 md:px-8">
          <Logo />

          <nav
            aria-label="Main"
            className="hidden items-center gap-1 rounded-full border-2 border-pink-100 bg-white p-1 lg:flex"
          >
            {NAV.map((item) => {
              const active = isActive(pathname, item.href)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'rounded-full px-4 py-2 text-sm font-semibold transition-colors',
                    active
                      ? 'bg-pink-500 text-white shadow-[0_3px_0_#b81e61]'
                      : 'text-ink-soft hover:bg-pink-50 hover:text-ink',
                  )}
                >
                  {item.label}
                </Link>
              )
            })}
          </nav>

          <div className="flex items-center gap-2">
            <a
              href={chatLink}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Chat with Nabs_ng on WhatsApp"
              className="hidden size-11 place-items-center rounded-full border-2 border-pink-200 bg-white text-ink shadow-[0_4px_0_#ffc9e1] transition hover:bg-pink-50 active:translate-y-1 sm:grid"
            >
              <MessageCircle className="size-5" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={openCart}
              data-cart-anchor
              aria-label={`Open bag, ${count} item${count === 1 ? '' : 's'}`}
              className="relative grid size-11 place-items-center rounded-full border-2 border-pink-200 bg-white text-ink shadow-[0_4px_0_#ffc9e1] transition hover:bg-pink-50 active:translate-y-1"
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
              onClick={() => setMenuOpen((value) => !value)}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav"
              className="grid size-11 place-items-center rounded-full border-2 border-pink-200 bg-white text-ink shadow-[0_4px_0_#ffc9e1] transition hover:bg-pink-50 active:translate-y-1 lg:hidden"
            >
              {menuOpen ? (
                <X className="size-5" aria-hidden="true" />
              ) : (
                <Menu className="size-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {menuOpen ? (
            <motion.nav
              id="mobile-nav"
              aria-label="Mobile"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.24, ease: 'easeOut' }}
              className="overflow-hidden border-t-2 border-pink-100 lg:hidden"
            >
              <div className="space-y-1.5 px-4 py-4">
                {NAV.map((item) => {
                  const active = isActive(pathname, item.href)
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={active ? 'page' : undefined}
                      className={cn(
                        'flex items-center justify-between rounded-2xl px-4 py-3 font-display text-lg font-semibold transition-colors',
                        active ? 'bg-pink-500 text-white' : 'bg-pink-50 text-ink hover:bg-pink-100',
                      )}
                    >
                      {item.label}
                    </Link>
                  )
                })}
                <div className="flex gap-2 pt-1">
                  <a
                    href={chatLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-candy flex h-11 flex-1 items-center justify-center gap-2 text-sm"
                  >
                    <MessageCircle className="size-4" aria-hidden="true" />
                    WhatsApp us
                  </a>
                  <Link
                    href="/admin"
                    className="btn-candy flex h-11 flex-1 items-center justify-center text-sm"
                  >
                    Admin
                  </Link>
                </div>
              </div>
            </motion.nav>
          ) : null}
        </AnimatePresence>
      </header>
    </>
  )
}
