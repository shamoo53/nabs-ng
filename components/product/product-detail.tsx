'use client'

import {
  ArrowLeft,
  Banknote,
  ChevronRight,
  MessageCircle,
  Minus,
  Plus,
  RefreshCw,
  ShoppingBag,
  Truck,
} from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import Link from 'next/link'
import { useRef, useState } from 'react'
import { toast } from 'sonner'

import { ProductCard } from '@/components/product-card'
import { ProductImage } from '@/components/product-image'
import { Reveal } from '@/components/reveal'
import { addToCart, openCart } from '@/lib/cart'
import { colorHex } from '@/lib/constants'
import { flyToCart } from '@/lib/fly'
import { formatNaira, whatsappLink } from '@/lib/format'
import { useDB } from '@/lib/store'
import type { Product, Settings } from '@/lib/types'
import { cn } from '@/lib/utils'

export function ProductDetail({ slug }: { slug: string }) {
  const { products, settings } = useDB()
  const product = products.find((item) => item.slug === slug)

  if (!product) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-20 md:px-8">
        <div className="rubber-card px-6 py-12 text-center">
          <h1 className="text-3xl font-bold text-ink">We couldn&apos;t find that pair</h1>
          <p className="mt-3 text-ink-soft">
            It may have been renamed or removed from the catalog. Have a look at what is in stock
            right now.
          </p>
          <Link href="/shop" className="btn-pink mt-6 inline-flex h-12 items-center gap-2 px-6 text-sm">
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to the shop
          </Link>
        </div>
      </section>
    )
  }

  const sameCategory = products.filter((item) => item.id !== product.id && item.category === product.category)
  const otherCategories = products.filter((item) => item.id !== product.id && item.category !== product.category)
  const related = [...sameCategory, ...otherCategories].slice(0, 4)

  return <ProductView key={product.id} product={product} related={related} settings={settings} />
}

function ProductView({
  product,
  related,
  settings,
}: {
  product: Product
  related: Product[]
  settings: Settings
}) {
  const reduce = useReducedMotion()
  const [color, setColor] = useState(product.colors[0])
  const [size, setSize] = useState(product.sizes.length === 1 ? product.sizes[0] : '')
  const [qty, setQty] = useState(1)
  const [sizeError, setSizeError] = useState(false)
  const [imageIndex, setImageIndex] = useState(0)
  const imageWrapRef = useRef<HTMLDivElement>(null)

  const mainImage = product.images[imageIndex] ?? product.images[0]
  const soldOut = product.stock < 1
  const maxQty = Math.max(1, Math.min(10, product.stock))
  const lineTotal = product.price * qty

  const handleAdd = () => {
    if (!size) {
      setSizeError(true)
      toast.error('Choose a size first', {
        description: 'Pick your EU size so we send the right pair.',
      })
      return
    }
    const result = addToCart(product, { size, color, qty })
    if (!result.ok) {
      toast.error('Could not add to bag', { description: result.error })
      return
    }
    toast.success(`${product.name} added to your bag`, {
      description: `Size ${size} · ${color} · ${qty} pair${qty > 1 ? 's' : ''}`,
    })
    const rect = imageWrapRef.current?.getBoundingClientRect()
    if (rect) flyToCart(mainImage, rect)
    window.setTimeout(() => openCart(), reduce ? 0 : 460)
  }

  const sizeLabel = product.sizes.length === 1 && product.sizes[0] === 'One size' ? 'One size' : 'Size (EU)'
  const chatLink = whatsappLink(
    settings.whatsapp,
    `Hi Nabs_ng! I have a question about the ${product.name} in ${color}.`,
  )

  return (
    <div className="bg-white">
      <div className="mx-auto max-w-7xl px-4 py-6 md:px-8 md:py-10">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-sm text-ink-soft">
          <Link href="/" className="transition hover:text-pink-600">
            Home
          </Link>
          <ChevronRight className="size-3.5" aria-hidden="true" />
          <Link href="/shop" className="transition hover:text-pink-600">
            Shop
          </Link>
          <ChevronRight className="size-3.5" aria-hidden="true" />
          <Link
            href={`/shop?category=${encodeURIComponent(product.category)}`}
            className="transition hover:text-pink-600"
          >
            {product.category}
          </Link>
          <ChevronRight className="size-3.5" aria-hidden="true" />
          <span aria-current="page" className="font-semibold text-ink">
            {product.name}
          </span>
        </nav>

        <div className="mt-6 grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
          <div>
            <div ref={imageWrapRef} className="relative">
              <div className="overflow-hidden rounded-4xl border-[3px] border-pink-100 bg-pink-50 shadow-[0_12px_0_-2px_#ffe0ee]">
                <ProductImage
                  src={mainImage}
                  alt={`${product.name} in ${color}`}
                  color={color}
                  className="aspect-square rounded-[1.6rem]"
                  priority
                />
              </div>

              {product.featured && !soldOut ? (
                <span className="sticker absolute left-4 top-4 -rotate-3 rounded-full bg-pink-500 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-white">
                  Best seller
                </span>
              ) : null}

              {soldOut ? (
                <div className="absolute inset-0 grid place-items-center rounded-4xl bg-white/70 backdrop-blur-[2px]">
                  <span className="sticker -rotate-3 rounded-full bg-ink px-6 py-2.5 font-display text-xl font-semibold text-white">
                    Sold out
                  </span>
                </div>
              ) : null}
            </div>

            {product.images.length > 1 ? (
              <div className="mt-4 flex flex-wrap gap-3" role="group" aria-label="Product images">
                {product.images.map((image, index) => (
                  <button
                    key={`${image.slice(0, 32)}-${index}`}
                    type="button"
                    onClick={() => setImageIndex(index)}
                    aria-label={`Show image ${index + 1} of ${product.images.length}`}
                    aria-pressed={imageIndex === index}
                    className={cn(
                      'overflow-hidden rounded-2xl border-[3px] transition',
                      imageIndex === index ? 'border-pink-500' : 'border-pink-100 hover:border-pink-300',
                    )}
                  >
                    <img src={image} alt="" className="size-20 object-cover" />
                  </button>
                ))}
              </div>
            ) : null}

            <div className="mt-6 hidden gap-3 rounded-3xl border-2 border-pink-100 bg-cream p-4 sm:grid sm:grid-cols-3">
              {[
                { icon: Banknote, label: 'Bank transfer + receipt upload' },
                { icon: Truck, label: `${formatNaira(settings.delivery_fee)} delivery, nationwide` },
                { icon: RefreshCw, label: '3-day size exchange' },
              ].map((perk) => (
                <div key={perk.label} className="flex items-start gap-2.5 text-xs font-semibold leading-snug text-ink">
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-white text-pink-600 shadow-[0_2px_0_#ffc9e1]">
                    <perk.icon className="size-4" aria-hidden="true" />
                  </span>
                  {perk.label}
                </div>
              ))}
            </div>
          </div>

          <div>
            <span className="inline-flex rounded-full border-2 border-pink-100 bg-pink-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-ink-soft">
              {product.category}
            </span>
            <h1 className="mt-3 text-4xl font-bold leading-[1.05] text-ink md:text-5xl">{product.name}</h1>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <p className="font-display text-3xl font-bold text-ink">{formatNaira(product.price)}</p>
              {soldOut ? (
                <span className="rounded-full border-2 border-[#f3b0a8] bg-bad-bg px-3 py-1 text-xs font-bold uppercase tracking-wider text-bad">
                  Sold out
                </span>
              ) : product.stock <= 10 ? (
                <span className="rounded-full bg-pink-500 px-3 py-1 text-xs font-bold text-white shadow-[0_3px_0_#b81e61]">
                  Only {product.stock} left
                </span>
              ) : (
                <span className="rounded-full border-2 border-[#9fe0b5] bg-ok-bg px-3 py-1 text-xs font-bold uppercase tracking-wider text-ok">
                  In stock
                </span>
              )}
            </div>

            <p className="mt-4 text-base leading-relaxed text-ink-soft">{product.description}</p>

            <fieldset className="mt-7">
              <legend className="text-sm font-bold text-ink">
                Colour: <span className="font-semibold text-ink-soft">{color}</span>
              </legend>
              <div className="mt-3 flex flex-wrap gap-3">
                {product.colors.map((name) => (
                  <button
                    key={name}
                    type="button"
                    onClick={() => setColor(name)}
                    aria-label={`Choose ${name}`}
                    aria-pressed={color === name}
                    title={name}
                    className={cn(
                      'grid size-11 place-items-center rounded-full border-2 transition-transform hover:scale-105',
                      color === name
                        ? 'border-pink-500 ring-2 ring-pink-200 ring-offset-2 ring-offset-white'
                        : 'border-white shadow-[0_0_0_2px_#ffd3e5]',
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
            </fieldset>

            <fieldset className="mt-7">
              <div className="flex items-center justify-between gap-3">
                <legend className="text-sm font-bold text-ink">
                  {sizeLabel} {size ? <span className="font-semibold text-ink-soft">· {size}</span> : null}
                </legend>
                <span className="text-xs text-ink-soft">
                  {product.category === 'Kids' ? 'EU kids sizing' : 'Runs true to size'}
                </span>
              </div>
              <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label={sizeLabel}>
                {product.sizes.map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => {
                      setSize(value)
                      setSizeError(false)
                    }}
                    aria-pressed={size === value}
                    className={cn(
                      'h-11 min-w-14 rounded-full border-2 px-4 text-sm font-bold transition',
                      size === value
                        ? 'border-pink-500 bg-pink-500 text-white shadow-[0_4px_0_#b81e61]'
                        : 'border-pink-200 bg-white text-ink hover:bg-pink-50',
                    )}
                  >
                    {value === 'One size' ? 'One size' : value}
                  </button>
                ))}
              </div>
              {sizeError ? (
                <p role="alert" className="mt-2 text-sm font-semibold text-destructive">
                  Choose a size before adding to your bag.
                </p>
              ) : (
                <p className="mt-2 text-xs text-ink-soft">
                  {product.sizes.length === 1
                    ? 'This item fits every pair.'
                    : 'Between sizes? Size down for a snug fit, or message us on WhatsApp for help.'}
                </p>
              )}
            </fieldset>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <div className="flex h-14 shrink-0 items-center justify-between gap-3 rounded-full border-2 border-pink-200 bg-white px-2 shadow-[0_4px_0_#ffc9e1] sm:w-40">
                <button
                  type="button"
                  onClick={() => setQty((value) => Math.max(1, value - 1))}
                  disabled={qty <= 1}
                  aria-label="Decrease quantity"
                  className="grid size-10 place-items-center rounded-full bg-pink-50 text-ink transition hover:bg-pink-100 disabled:opacity-40"
                >
                  <Minus className="size-4" strokeWidth={3} aria-hidden="true" />
                </button>
                <span className="font-display text-lg font-bold text-ink" aria-live="polite">
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() => setQty((value) => Math.min(maxQty, value + 1))}
                  disabled={qty >= maxQty}
                  aria-label="Increase quantity"
                  className="grid size-10 place-items-center rounded-full bg-pink-50 text-ink transition hover:bg-pink-100 disabled:opacity-40"
                >
                  <Plus className="size-4" strokeWidth={3} aria-hidden="true" />
                </button>
              </div>

              <motion.button
                type="button"
                onClick={handleAdd}
                disabled={soldOut}
                whileTap={reduce || soldOut ? undefined : { scale: 0.97 }}
                className="btn-pink inline-flex h-14 flex-1 items-center justify-center gap-2 px-6 text-base"
              >
                <ShoppingBag className="size-5" aria-hidden="true" />
                {soldOut ? 'Sold out' : `Add to bag · ${formatNaira(lineTotal)}`}
              </motion.button>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-ink-soft">
              {soldOut
                ? 'This pair is out of stock. Message us and we will let you know when it returns.'
                : 'No card needed. Pay by bank transfer at checkout, then upload your receipt so we can confirm your payment.'}
            </p>

            <a
              href={chatLink}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-pink-600 transition hover:text-pink-700"
            >
              <MessageCircle className="size-4" aria-hidden="true" />
              Ask about this pair on WhatsApp
            </a>

            <div className="mt-7 grid gap-3 rounded-3xl border-2 border-pink-100 bg-cream p-5 sm:hidden">
              {[
                { icon: Banknote, label: 'Bank transfer + receipt upload' },
                { icon: Truck, label: `${formatNaira(settings.delivery_fee)} delivery, nationwide` },
                { icon: RefreshCw, label: '3-day size exchange' },
              ].map((perk) => (
                <div key={perk.label} className="flex items-center gap-2.5 text-sm font-semibold text-ink">
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-white text-pink-600 shadow-[0_2px_0_#ffc9e1]">
                    <perk.icon className="size-4" aria-hidden="true" />
                  </span>
                  {perk.label}
                </div>
              ))}
            </div>
          </div>
        </div>

        {related.length > 0 ? (
          <div className="mt-16 md:mt-20">
            <Reveal className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="font-display text-sm font-semibold uppercase tracking-[0.2em] text-pink-500">
                  Goes well with
                </p>
                <h2 className="mt-2 text-3xl font-bold text-ink md:text-4xl">Complete the look</h2>
              </div>
              <Link href="/shop" className="text-sm font-semibold text-pink-600 transition hover:text-pink-700">
                See all products
              </Link>
            </Reveal>
            <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((item, index) => (
                <Reveal key={item.id} delay={index * 0.06} className="h-full">
                  <ProductCard product={item} />
                </Reveal>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  )
}
