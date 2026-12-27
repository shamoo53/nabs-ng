import type { Metadata } from 'next'
import { Suspense } from 'react'

import { OrdersAdmin } from '@/components/admin/orders-admin'

export const metadata: Metadata = {
  title: 'Orders',
}

export default function AdminOrdersPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-4xl border-[3px] border-pink-100 bg-white p-6">
          <div className="h-8 w-40 animate-pulse rounded-full bg-pink-100" />
          <div className="mt-6 space-y-3">
            {Array.from({ length: 5 }, (_, index) => (
              <div key={index} className="h-16 animate-pulse rounded-2xl bg-pink-50" />
            ))}
          </div>
        </div>
      }
    >
      <OrdersAdmin />
    </Suspense>
  )
}
