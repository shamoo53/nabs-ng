import type { Metadata } from 'next'

import { AdminGuard } from '@/components/admin/admin-guard'
import { PageTransition } from '@/components/page-transition'

export const metadata: Metadata = {
  title: {
    default: 'Admin',
    template: '%s · Nabs_ng Admin',
  },
  robots: { index: false, follow: false },
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AdminGuard>
      <PageTransition>{children}</PageTransition>
    </AdminGuard>
  )
}
