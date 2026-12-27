'use client'

import { ArrowRight } from 'lucide-react'
import Link from 'next/link'

import { ProductCard } from '@/components/product-card'
import { Reveal } from '@/components/reveal'
import { useDB } from '@/lib/store'

export function BestSellers() {
  const { products } = useDB()
  const featured = products.filter((product) => product.featured && product.stock > 0).slice(0, 4)
  const picks = featured.length ? featured : products.slice(0, 4)

  return (
    <section className="bg-white pb-16 md:pb-24">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <Reveal className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-display text-sm font-semibold uppercase tracking-[0.2em] text-pink-500">
              Fan favourites
            </p>
            <h2 className="mt-2 text-3xl font-bold text-ink md:text-5xl">Best sellers</h2>
          </div>
          <Link href="/shop" className="btn-pink inline-flex h-11 w-fit items-center gap-2 px-5 text-sm">
            Shop all pairs
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </Reveal>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {picks.map((product, index) => (
            <Reveal key={product.id} delay={index * 0.07} className="h-full">
              <ProductCard product={product} priority={index < 2} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
