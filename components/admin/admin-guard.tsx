'use client'

import { Loader2 } from 'lucide-react'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

import { AdminShell } from '@/components/admin/admin-shell'
import { getDBSnapshot, useDB } from '@/lib/store'

export function AdminGuard({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const { session } = useDB()
  const [hydrated, setHydrated] = useState(false)
  const isLogin = pathname === '/admin/login'

  useEffect(() => {
    setHydrated(true)
  }, [])

  useEffect(() => {
    if (!hydrated || isLogin) return
    if (getDBSnapshot().session?.role !== 'admin') {
      router.replace('/admin/login')
    }
  }, [hydrated, isLogin, session, router])

  if (isLogin) return <>{children}</>

  if (!hydrated || session?.role !== 'admin') {
    return (
      <div className="grid min-h-dvh place-items-center bg-cream" aria-busy="true">
        <span className="inline-flex items-center gap-2 rounded-full border-2 border-pink-100 bg-white px-5 py-3 text-sm font-semibold text-ink-soft">
          <Loader2 className="size-4 animate-spin text-pink-500" aria-hidden="true" />
          Checking admin access…
        </span>
      </div>
    )
  }

  return <AdminShell>{children}</AdminShell>
}
