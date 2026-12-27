'use client'

import { AnimatePresence, motion } from 'motion/react'
import {
  ArrowUpRight,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Settings,
  X,
} from 'lucide-react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'

import { Logo } from '@/components/logo'
import { logout, useDB } from '@/lib/store'
import { cn } from '@/lib/utils'

const NAV = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { href: '/admin/orders', label: 'Orders', icon: ClipboardList },
  { href: '/admin/products', label: 'Products', icon: Package },
  { href: '/admin/settings', label: 'Settings', icon: Settings },
]

function pageTitle(pathname: string) {
  if (pathname === '/admin') return 'Dashboard'
  if (pathname.startsWith('/admin/orders/')) return 'Review payment'
  if (pathname.startsWith('/admin/orders')) return 'Orders'
  if (pathname.startsWith('/admin/products')) return 'Products'
  if (pathname.startsWith('/admin/settings')) return 'Settings'
  return 'Admin'
}

function isActive(pathname: string, href: string, exact?: boolean) {
  if (exact) return pathname === href
  return pathname === href || pathname.startsWith(`${href}/`)
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const { session, orders } = useDB()
  const [menuOpen, setMenuOpen] = useState(false)
  const pendingCount = orders.filter((order) => order.status === 'pending').length

  useEffect(() => {
    setMenuOpen(false)
  }, [pathname])

  const handleLogout = () => {
    logout()
    toast('Signed out of admin', { description: 'See you next time.' })
    router.replace('/admin/login')
  }

  const navList = (
    <nav aria-label="Admin" className="flex flex-col gap-1.5">
      {NAV.map((item) => {
        const active = isActive(pathname, item.href, item.exact)
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-bold transition',
              active
                ? 'bg-pink-500 text-white shadow-[0_4px_0_#b81e61]'
                : 'text-ink-soft hover:bg-pink-50 hover:text-ink',
            )}
          >
            <item.icon className="size-5" strokeWidth={2.2} aria-hidden="true" />
            {item.label}
            {item.href === '/admin/orders' && pendingCount > 0 ? (
              <span
                className={cn(
                  'ml-auto grid h-6 min-w-6 place-items-center rounded-full px-1.5 text-xs font-bold',
                  active ? 'bg-white text-pink-600' : 'bg-pink-100 text-pink-700',
                )}
              >
                {pendingCount}
                <span className="sr-only"> pending</span>
              </span>
            ) : null}
          </Link>
        )
      })}
    </nav>
  )

  return (
    <div className="flex min-h-dvh bg-cream">
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r-2 border-pink-100 bg-white p-5 lg:flex">
        <Logo href="/admin" />
        <p className="mt-1 pl-11 text-[11px] font-bold uppercase tracking-wider text-ink-soft">
          Admin studio
        </p>

        <div className="mt-8 flex-1">{navList}</div>

        <div className="space-y-2 border-t-2 border-pink-100 pt-4">
          <Link
            href="/"
            className="btn-candy flex h-11 items-center justify-center gap-2 text-sm"
          >
            View store
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-full px-4 text-sm font-bold text-ink-soft transition hover:bg-pink-50 hover:text-ink"
          >
            <LogOut className="size-4" aria-hidden="true" />
            Log out
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b-2 border-pink-100 bg-white/95 backdrop-blur-md">
          <div className="flex h-16 items-center justify-between gap-3 px-4 md:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMenuOpen((value) => !value)}
                aria-label={menuOpen ? 'Close admin menu' : 'Open admin menu'}
                aria-expanded={menuOpen}
                aria-controls="admin-mobile-nav"
                className="grid size-10 place-items-center rounded-full border-2 border-pink-200 bg-white text-ink shadow-[0_3px_0_#ffc9e1] transition active:translate-y-0.5 lg:hidden"
              >
                {menuOpen ? (
                  <X className="size-5" aria-hidden="true" />
                ) : (
                  <Menu className="size-5" aria-hidden="true" />
                )}
              </button>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-pink-500">
                  Nabs_ng admin
                </p>
                <h1 className="font-display text-xl font-semibold leading-tight text-ink">
                  {pageTitle(pathname)}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Link
                href="/"
                className="hidden h-10 items-center gap-1.5 rounded-full border-2 border-pink-200 bg-white px-4 text-xs font-bold text-ink transition hover:bg-pink-50 sm:inline-flex"
              >
                View store
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </Link>
              <span className="hidden items-center gap-2 rounded-full border-2 border-pink-100 bg-cream px-3 py-1.5 md:inline-flex">
                <span className="grid size-7 place-items-center rounded-full bg-pink-500 text-xs font-bold text-white">
                  {(session?.name ?? 'A').charAt(0)}
                </span>
                <span className="text-xs font-bold text-ink">{session?.name ?? 'Admin'}</span>
              </span>
              <button
                type="button"
                onClick={handleLogout}
                aria-label="Log out of admin"
                className="grid size-10 place-items-center rounded-full border-2 border-pink-200 bg-white text-ink transition hover:bg-pink-50 active:translate-y-0.5"
              >
                <LogOut className="size-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <AnimatePresence>
            {menuOpen ? (
              <motion.div
                id="admin-mobile-nav"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.22, ease: 'easeOut' }}
                className="overflow-hidden border-t-2 border-pink-100 lg:hidden"
              >
                <div className="px-4 py-4">
                  {navList}
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="mt-2 flex h-11 w-full items-center justify-center gap-2 rounded-full border-2 border-pink-200 bg-white text-sm font-bold text-ink transition hover:bg-pink-50"
                  >
                    <LogOut className="size-4" aria-hidden="true" />
                    Log out
                  </button>
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </header>

        <main className="flex-1 px-4 py-6 md:px-8 md:py-8">{children}</main>
      </div>
    </div>
  )
}
