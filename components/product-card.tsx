'use client'

import { Heart, Plus } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import Link from 'next/link'
import { useRef, useState } from 'react'
import { toast } from 'sonner'

import { ProductImage } from '@/components/product-image'
import { addToCart } from '@/lib/cart'
import { colorHex } from '@/lib/constants'
import { flyToCart } from '@/lib/fly'
import { formatNaira } from '@/lib/format'
import type { Product } from '@/lib/types'
import { cn } from '@/lib/utils'

function quickAddSize(product: Product) {
  if (product.sizes.includes('One size')) return 'One size'
  if (product.sizes.includes('40')) return '40'
  return product.sizes[Math.floor(product.sizes.length / 2)]
}

export function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const reduce = useReducedMotion()
  const [color, setColor] = useState(product.colors[0])
  const [liked, setLiked] = useState(false)
  const [heartKey, setHeartKey] = useState(0)
  const imageWrapRef = useRef<HTMLDivElement>(null)
  const soldOut = product.stock < 1

  const toggleLike = () => {
    setLiked((value) => {
      const next = !value
      toast(next ? 'Saved to favourites' : 'Removed from favourites', {
        description: next ? `${product.name} is on your love list.` : undefined,
        duration: 2200,
      })
      return next
    })
    setHeartKey((key) => key + 1)
  }

  const handleQuickAdd = () => {
    if (soldOut) {
      toast.error(`${product.name} is sold out right now.`)
      return
    }
    const size = quickAddSize(product)
    const result = addToCart(product, { size, color, qty: 1 })
    if (!result.ok) {
      toast.error('Could not add to bag', { description: result.error })
      return
    }
    toast.success(`Added ${product.name} to your bag`, {
      description: `Size ${size} · ${color}`,
      duration: 2600,
    })
    const rect = imageWrapRef.current?.getBoundingClientRect()
    if (rect) flyToCart(product.images[0], rect)
  }

  return (
    <motion.article
      whileHover={reduce ? undefined : { y: -7, rotate: -0.6 }}
      transition={{ type: 'spring', stiffness: 320, damping: 22 }}
      className="group relative flex h-full flex-col rounded-4xl border-[3px] border-pink-100 bg-white p-3 shadow-[inset_0_2px_0_#fff,0_10px_0_-2px_#ffe0ee,0_24px_36px_-28px_rgba(230,51,127,0.5)]"
    >
      <div ref={imageWrapRef} className="relative">
        <Link
          href={`/product/${product.slug}`}
          className="block rounded-3xl focus-visible:outline-offset-4"
          aria-label={`View ${product.name}`}
        >
          <ProductImage
            src={product.images[0]}
            alt={`${product.name} in ${color}`}
            color={color}
            className="aspect-square rounded-3xl border-2 border-pink-100"
            priority={priority}
          />
        </Link>

        <span className="pointer-events-none absolute left-3 top-3 rounded-full border-2 border-pink-100 bg-white/95 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-ink-soft">
          {product.category}
        </span>

        <button
          type="button"
          onClick={toggleLike}
          aria-label={liked ? `Remove ${product.name} from favourites` : `Save ${product.name} to favourites`}
          aria-pressed={liked}
          className="absolute right-3 top-3 grid size-10 place-items-center rounded-full border-2 border-pink-100 bg-white/95 text-ink shadow-[0_3px_0_#ffd3e5] transition hover:bg-pink-50 active:translate-y-0.5"
        >
          <motion.span
            key={heartKey}
            initial={reduce ? false : { scale: 0.6 }}
            animate={{ scale: [0.6, 1.35, 1] }}
            transition={{ duration: 0.42, ease: 'easeOut' }}
            className="grid place-items-center"
          >
            <Heart
              className={cn('size-5', liked ? 'fill-pink-500 text-pink-500' : 'text-ink-soft')}
              strokeWidth={2.2}
              aria-hidden="true"
            />
          </motion.span>
        </button>

        {soldOut ? (
          <div className="absolute inset-0 grid place-items-center rounded-3xl bg-white/70 backdrop-blur-[2px]">
            <span className="sticker -rotate-3 rounded-full bg-ink px-5 py-2 font-display text-base font-semibold text-white">
              Sold out
            </span>
          </div>
        ) : (
          <button
            type="button"
            onClick={handleQuickAdd}
            aria-label={`Quick add ${product.name} in ${color}, size ${quickAddSize(product)}`}
            className="absolute bottom-3 right-3 grid size-12 place-items-center rounded-full border-[3px] border-white bg-pink-500 text-white shadow-[0_5px_0_#b81e61] transition hover:bg-pink-600 active:translate-y-1 active:shadow-[0_1px_0_#b81e61]"
          >
            <Plus className="size-6" strokeWidth={3} aria-hidden="true" />
          </button>
        )}

        {!soldOut && product.stock <= 10 ? (
          <span className="pointer-events-none absolute bottom-4 left-3 rounded-full bg-pink-500 px-3 py-1 text-[11px] font-bold text-white shadow-[0_3px_0_#b81e61]">
            Only {product.stock} left
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col px-1 pb-1 pt-3.5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-xl font-semibold leading-tight text-ink">
            <Link href={`/product/${product.slug}`} className="hover:text-pink-600">
              {product.name}
            </Link>
          </h3>
          <p className="shrink-0 font-display text-xl font-bold text-ink">{formatNaira(product.price)}</p>
        </div>

        <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-ink-soft">{product.description}</p>

        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label={`${product.name} colours`}>
            {product.colors.map((name) => (
              <button
                key={name}
                type="button"
                onClick={() => setColor(name)}
                onMouseEnter={() => setColor(name)}
                aria-label={`Show ${product.name} in ${name}`}
                aria-pressed={color === name}
                title={name}
                className={cn(
                  'relative size-7 rounded-full border-2 transition-transform hover:scale-110',
                  color === name
                    ? 'border-pink-500 ring-2 ring-pink-200 ring-offset-2 ring-offset-white'
                    : 'border-white shadow-[0_0_0_1.5px_#ffd3e5]',
                )}
                style={{
                  backgroundColor: colorHex(name),
                  backgroundImage:
                    name === 'Multicolor'
                      ? 'conic-gradient(#ff4f9a, #ffd166, #6ec6ff, #c7a6ff, #8fe3c0, #ff4f9a)'
                      : undefined,
                }}
              >
                <span className="sr-only">{name}</span>
              </button>
            ))}
          </div>
          <span className="text-right text-xs font-semibold text-ink-soft" aria-live="polite">
            {color}
          </span>
        </div>
      </div>
    </motion.article>
  )
}
