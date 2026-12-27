import type { Metadata } from 'next'
import { Suspense } from 'react'

import { ShopContent } from '@/components/shop/shop-content'

export const metadata: Metadata = {
  title: 'Shop all clogs, slides, sandals & charms',
  description:
    'Browse every Nabs_ng product: classic clogs, platform clogs, pillow slides, sport slides, double strap sandals, kids clogs and charm packs. Filter by collection or search a colour.',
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
