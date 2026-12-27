'use client'

import { Heart, Plus, Sparkles, X } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import Link from 'next/link'
import { useEffect, useMemo, useRef, useState } from 'react'
import { toast } from 'sonner'

import { ProductImage } from '@/components/product-image'
import { addToCart } from '@/lib/cart'
import {
  colorHasStock,
  discountPercent,
  frequentlyBoughtWith,
  isSoldOut,
  productStock,
  sizeStockMap,
} from '@/lib/catalog'
import { colorFilter, colorHex, DEPARTMENT_META } from '@/lib/constants'
import { flyToCart } from '@/lib/fly'
import { formatNaira } from '@/lib/format'
import { useDB } from '@/lib/store'
import type { Product } from '@/lib/types'
import { cn } from '@/lib/utils'
import { useWishlist } from '@/lib/wishlist'

export function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const reduce = useReducedMotion()
  const { products } = useDB()
  const wishlist = useWishlist()
  const meta = DEPARTMENT_META[product.department]

  const initialColor =
    product.colors.find((name) => colorHasStock(product, name)) ?? product.colors[0]
  const [color, setColor] = useState(initialColor)
  const [hovered, setHovered] = useState(false)
  const [pickerOpen, setPickerOpen] = useState(false)
  const [heartKey, setHeartKey] = useState(0)
  const imageWrapRef = useRef<HTMLDivElement>(null)
  const pickerRef = useRef<HTMLDivElement>(null)
  const addButtonRef = useRef<HTMLButtonElement>(null)

  const liked = wishlist.ids.includes(product.id)
  const stock = productStock(product)
  const soldOut = isSoldOut(product)
  const discount = discountPercent(product)
  const companion = useMemo(() => frequentlyBoughtWith(product, products), [product, products])
  const sizeMap = useMemo(() => sizeStockMap(product, color), [product, color])
  const colorAvailable = colorHasStock(product, color)
  const needsPicker = product.sizes.length > 1

  useEffect(() => {
    if (!pickerOpen) return
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node
      if (pickerRef.current?.contains(target) || addButtonRef.current?.contains(target)) return
      setPickerOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [pickerOpen])

  const toggleLike = () => {
    const next = wishlist.toggle(product.id)
    toast(next ? 'Saved to favourites' : 'Removed from favourites', {
      description: next ? `${product.name} is on your love list.` : undefined,
      duration: 2200,
    })
    setHeartKey((key) => key + 1)
  }

  const flyFromCard = () => {
    const rect = imageWrapRef.current?.getBoundingClientRect()
    if (rect) flyToCart(product.images[0], rect)
  }

  const addWithSize = (size: string) => {
    const result = addToCart(product, { size, color, qty: 1 })
    if (!result.ok) {
      toast.error('Could not add to bag', { description: result.error })
      return
    }
    toast.success(`Added ${product.name} to your bag`, {
      description: `Size ${size} · ${color}`,
      duration: 2600,
    })
    setPickerOpen(false)
    flyFromCard()
  }

  const handleQuickAdd = () => {
    if (soldOut) {
      toast.error(`${product.name} is sold out right now.`)
      return
    }
    if (!colorAvailable) {
      toast.error(`${product.name} is out of stock in ${color}.`, {
        description: 'Try another colour swatch.',
      })
      return
    }
    if (!needsPicker) {
      addWithSize(product.sizes[0])
      return
    }
    setPickerOpen((value) => !value)
  }

  const pickerId = `size-picker-${product.id}`

  return (
    <motion.article
      whileHover={reduce ? undefined : { y: -7 }}
      transition={{ type: 'spring', stiffness: 320, damping: 22 }}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setHovered(false)
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && pickerOpen) {
          setPickerOpen(false)
          addButtonRef.current?.focus()
        }
      }}
      className="group relative flex h-full flex-col rounded-4xl border-[3px] border-pink-100 bg-white p-3 shadow-[inset_0_2px_0_#fff,0_10px_0_-2px_#ffe0ee,0_24px_36px_-28px_rgba(230,51,127,0.5)]"
    >
      <div
        ref={imageWrapRef}
        className="relative overflow-hidden rounded-3xl border-2 border-pink-100 bg-pink-50"
      >
        <Link
          href={`/product/${product.slug}`}
          className="block rounded-3xl focus-visible:outline-offset-4"
          aria-label={`View ${product.name}`}
        >
          <ProductImage
            src={product.images[0]}
            alt={`${product.name} in ${color}`}
            color={color}
            className="aspect-square rounded-[1.35rem]"
            priority={priority}
          />
          {product.images[1] ? (
            <motion.img
              src={product.images[1]}
              alt=""
              aria-hidden="true"
              loading="lazy"
              decoding="async"
              initial={false}
              animate={{ opacity: hovered ? 1 : 0 }}
              transition={{ duration: reduce ? 0 : 0.35, ease: 'easeOut' }}
              className="pointer-events-none absolute inset-0 size-full rounded-[1.35rem] object-cover"
              style={{ filter: color === 'Multicolor' ? undefined : colorFilter(color) }}
            />
          ) : null}
        </Link>

        <div className="pointer-events-none absolute left-3 top-3 flex max-w-[70%] flex-col items-start gap-1.5">
          <span
            className={cn(
              'rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide shadow-[0_2px_0_rgba(42,18,32,0.08)]',
              meta.badge,
            )}
          >
            {meta.label}
          </span>
          <span className="rounded-full border border-pink-100 bg-white/95 px-2.5 py-0.5 text-[11px] font-semibold text-ink-soft">
            Brand: {product.brand}
          </span>
          {product.is_bundle ? (
            <span className="rounded-full bg-pink-600 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-white">
              Bundle · save {discount}%
            </span>
          ) : discount > 0 ? (
            <span className="rounded-full bg-pink-600 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-white">
              Save {discount}%
            </span>
          ) : null}
        </div>

        <button
          type="button"
          onClick={toggleLike}
          aria-label={
            liked ? `Remove ${product.name} from favourites` : `Save ${product.name} to favourites`
          }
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
          <div className="absolute inset-0 grid place-items-center rounded-[1.35rem] bg-white/70 backdrop-blur-[2px]">
            <span className="sticker -rotate-3 rounded-full bg-ink px-5 py-2 font-display text-base font-semibold text-white">
              Sold out
            </span>
          </div>
        ) : (
          <button
            ref={addButtonRef}
            type="button"
            onClick={handleQuickAdd}
            aria-label={
              needsPicker
                ? `Choose a size for ${product.name} in ${color}`
                : `Quick add ${product.name} in ${color}, size ${product.sizes[0]}`
            }
            aria-expanded={needsPicker ? pickerOpen : undefined}
            aria-controls={needsPicker ? pickerId : undefined}
            className="absolute bottom-3 right-3 grid size-12 place-items-center rounded-full border-[3px] border-white bg-pink-500 text-white shadow-[0_5px_0_#b81e61] transition hover:bg-pink-600 active:translate-y-1 active:shadow-[0_1px_0_#b81e61]"
          >
            <Plus className="size-6" strokeWidth={3} aria-hidden="true" />
          </button>
        )}

        {!soldOut && stock <= 10 ? (
          <span className="pointer-events-none absolute bottom-4 left-3 rounded-full bg-pink-500 px-3 py-1 text-[11px] font-bold text-white shadow-[0_3px_0_#b81e61]">
            Only {stock} left
          </span>
        ) : null}

        <AnimatePresence>
          {pickerOpen && !soldOut ? (
            <motion.div
              ref={pickerRef}
              id={pickerId}
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.97 }}
              transition={reduce ? { duration: 0.1 } : { type: 'spring', stiffness: 380, damping: 28 }}
              className="absolute inset-x-2 bottom-2 z-20 rounded-2xl border-2 border-pink-200 bg-white p-3 shadow-[0_14px_30px_-14px_rgba(42,18,32,0.45)]"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm font-bold text-ink">
                  Pick a size
                  <span className="ml-1 font-semibold text-ink-soft">· {color}</span>
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setPickerOpen(false)
                    addButtonRef.current?.focus()
                  }}
                  aria-label="Close size picker"
                  className="grid size-7 shrink-0 place-items-center rounded-full border border-pink-200 text-ink-soft transition hover:bg-pink-50 hover:text-ink"
                >
                  <X className="size-3.5" aria-hidden="true" />
                </button>
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label={`${product.name} sizes`}>
                {product.sizes.map((size) => {
                  const available = (sizeMap[size] ?? 0) > 0
                  return (
                    <button
                      key={size}
                      type="button"
                      disabled={!available}
                      onClick={() => addWithSize(size)}
                      aria-label={
                        available ? `Add size ${size} to bag` : `Size ${size} is out of stock`
                      }
                      className={cn(
                        'h-9 min-w-11 rounded-full border-2 px-3 text-sm font-bold transition',
                        available
                          ? 'border-pink-200 bg-white text-ink hover:border-pink-500 hover:bg-pink-50'
                          : 'cursor-not-allowed border-pink-100 bg-cream text-ink-soft/60 line-through',
                      )}
                    >
                      {size}
                    </button>
                  )
                })}
              </div>
              <p className="mt-2 text-[11px] text-ink-soft">
                Crossed-out sizes are out of stock in {color}.
              </p>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      <div className="flex flex-1 flex-col px-1 pb-1 pt-3.5">
        <p className="text-[11px] font-bold uppercase tracking-wider text-ink-soft">
          {product.subcategory}
        </p>
        <div className="mt-0.5 flex items-start justify-between gap-3">
          <h3 className="font-display text-xl font-semibold leading-tight text-ink">
            <Link href={`/product/${product.slug}`} className="hover:text-pink-600">
              {product.name}
            </Link>
          </h3>
          <div className="shrink-0 text-right">
            <p className="font-display text-xl font-bold leading-none text-ink">
              {formatNaira(product.price)}
            </p>
            {product.compare_at_price && product.compare_at_price > product.price ? (
              <p className="mt-1 text-xs font-semibold text-ink-soft line-through">
                {formatNaira(product.compare_at_price)}
              </p>
            ) : null}
          </div>
        </div>

        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-ink-soft">
          {product.description}
        </p>

        <div className="mt-3 flex items-center justify-between gap-3">
          <div
            className="flex flex-wrap items-center gap-2"
            role="group"
            aria-label={`${product.name} colours`}
          >
            {product.colors.map((name) => {
              const available = colorHasStock(product, name)
              return (
                <button
                  key={name}
                  type="button"
                  onClick={() => setColor(name)}
                  onMouseEnter={() => setColor(name)}
                  aria-label={`Show ${product.name} in ${name}${available ? '' : ' (out of stock)'}`}
                  aria-pressed={color === name}
                  title={available ? name : `${name} — out of stock`}
                  className={cn(
                    'relative size-7 rounded-full border-2 transition-transform hover:scale-110',
                    color === name
                      ? 'border-pink-500 ring-2 ring-pink-200 ring-offset-2 ring-offset-white'
                      : 'border-white shadow-[0_0_0_1.5px_#ffd3e5]',
                    !available && 'opacity-45',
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
              )
            })}
          </div>
          <span
            className={cn(
              'shrink-0 text-right text-xs font-semibold',
              colorAvailable ? 'text-ink-soft' : 'text-destructive',
            )}
            aria-live="polite"
          >
            {colorAvailable ? color : `${color} sold out`}
          </span>
        </div>

        {companion ? (
          <Link
            href={`/product/${companion.slug}`}
            className="mt-3 flex items-center gap-2 rounded-2xl border-2 border-dashed border-pink-200 bg-cream px-3 py-2 text-xs font-semibold text-ink-soft transition hover:border-pink-300 hover:text-ink"
          >
            <Sparkles className="size-4 shrink-0 text-pink-500" aria-hidden="true" />
            <span className="min-w-0 flex-1 truncate">
              Frequently bought with{' '}
              <span className="font-bold text-ink">{companion.name}</span> ·{' '}
              {formatNaira(companion.price)}
            </span>
          </Link>
        ) : null}
      </div>
    </motion.article>
  )
}
