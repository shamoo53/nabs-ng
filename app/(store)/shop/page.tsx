import type { Metadata } from 'next'
import { Suspense } from 'react'

import { ShopContent } from '@/components/shop/shop-content'

export const metadata: Metadata = {
  title: 'Shop clogs, bags, Skechers & socks',
  description:
    'Browse every Nabs_ng product: clogs, bags, Skechers sneakers, socks, Jibbitz charms and bundled sets. Filter by department, size, colour, price and department-specific styles.',
}

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-16 md:px-8">
          <div className="h-10 w-56 animate-pulse rounded-full bg-pink-100" />
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }, (_, index) => (
              <div key={index} className="aspect-[3/4] animate-pulse rounded-4xl bg-pink-50" />
            ))}
          </div>
        </div>
      }
    >
      <ShopContent />
    </Suspense>
  )
}
