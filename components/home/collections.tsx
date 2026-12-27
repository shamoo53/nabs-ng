import { ArrowUpRight } from 'lucide-react'
import Link from 'next/link'

import { Reveal } from '@/components/reveal'
import { CATEGORIES, CATEGORY_BLURBS, COLLECTION_IMAGES } from '@/lib/constants'
import { cn } from '@/lib/utils'

const SPANS: Record<string, string> = {
  'Classic Clogs': 'md:col-span-3 md:row-span-2',
  Slides: 'md:col-span-3 md:row-span-2',
  Sandals: 'md:col-span-2',
  Kids: 'md:col-span-2',
  Jibbitz: 'md:col-span-2',
}

export function Collections() {
  return (
    <section className="bg-white py-14 md:py-20">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <Reveal className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-display text-sm font-semibold uppercase tracking-[0.2em] text-pink-500">
              Find your fit
            </p>
            <h2 className="mt-2 max-w-xl text-3xl font-bold text-ink md:text-5xl">
              Five collections, one very comfy family
            </h2>
          </div>
          <Link
            href="/shop"
            className="btn-candy inline-flex h-11 w-fit items-center gap-2 px-5 text-sm"
          >
            Shop everything
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
        </Reveal>

        <div className="mt-8 grid gap-4 md:grid-cols-6 md:grid-rows-[repeat(2,minmax(0,1fr))_auto]">
          {CATEGORIES.map((category, index) => (
            <Reveal
              key={category}
              delay={index * 0.06}
              className={cn('min-h-[220px]', SPANS[category])}
            >
              <Link
                href={`/shop?category=${encodeURIComponent(category)}`}
                className="group relative flex h-full min-h-[220px] flex-col justify-end overflow-hidden rounded-4xl border-[3px] border-pink-100 bg-pink-50 p-6 shadow-[0_10px_0_-2px_#ffe0ee] transition-transform duration-200 hover:-translate-y-1 focus-visible:outline-offset-4"
              >
                <img
                  src={COLLECTION_IMAGES[category]}
                  alt=""
                  className="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-105"
                  loading="lazy"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/35 to-ink/0"
                />
                <div className="relative">
                  <div className="flex items-end justify-between gap-4">
                    <div>
                      <h3 className="font-display text-2xl font-bold text-white md:text-3xl">
                        {category}
                      </h3>
                      <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-white/85">
                        {CATEGORY_BLURBS[category]}
                      </p>
                    </div>
                    <span className="grid size-11 shrink-0 place-items-center rounded-full border-2 border-white/70 bg-white/15 text-white backdrop-blur-sm transition-transform duration-200 group-hover:rotate-45">
                      <ArrowUpRight className="size-5" aria-hidden="true" />
                    </span>
                  </div>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
