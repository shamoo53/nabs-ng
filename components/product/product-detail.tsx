'use client'

import {
  ArrowLeft,
  ArrowRight,
  Banknote,
  ChevronRight,
  MessageCircle,
  Minus,
  Plus,
  RefreshCw,
  Ruler,
  ShoppingBag,
  Sparkles,
  Truck,
  ZoomIn,
} from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import Link from 'next/link'
import { useMemo, useRef, useState, type MouseEvent } from 'react'
import { toast } from 'sonner'

import { Modal } from '@/components/modal'
import { ProductCard } from '@/components/product-card'
import { Reveal } from '@/components/reveal'
import { addDefaultToCart, addToCart, openCart } from '@/lib/cart'
import {
  colorHasStock,
  completeTheLook,
  discountPercent,
  frequentlyBoughtWith,
  hasSizeGuide,
  isFootwear,
  isKidsSizing,
  isSoldOut,
  productStock,
  sizeStockMap,
  variantStock,
} from '@/lib/catalog'
import {
  colorFilter,
  colorHex,
  DEPARTMENT_META,
  FOOTWEAR_SIZE_GUIDE,
  GENDER_LABELS,
  KIDS_SIZE_GUIDE,
} from '@/lib/constants'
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
          <h1 className="text-3xl font-bold text-ink">We couldn&apos;t find that item</h1>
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

  const related = completeTheLook(product, products)
  const companion = frequentlyBoughtWith(product, products)

  return (
    <ProductView
      key={product.id}
      product={product}
      products={products}
      related={related}
      companion={companion}
      settings={settings}
    />
  )
}

function ProductView({
  product,
  products,
  related,
  companion,
  settings,
}: {
  product: Product
  products: Product[]
  related: Product[]
  companion: Product | null
  settings: Settings
}) {
  const reduce = useReducedMotion()
  const meta = DEPARTMENT_META[product.department]
  const [color, setColor] = useState(
    product.colors.find((name) => colorHasStock(product, name)) ?? product.colors[0],
  )
  const [size, setSize] = useState(product.sizes.length === 1 ? product.sizes[0] : '')
  const [qty, setQty] = useState(1)
  const [sizeError, setSizeError] = useState(false)
  const [imageIndex, setImageIndex] = useState(0)
  const [zoom, setZoom] = useState(false)
  const [zoomPos, setZoomPos] = useState({ x: 50, y: 50 })
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false)
  const imageWrapRef = useRef<HTMLDivElement>(null)

  const mainImage = product.images[imageIndex] ?? product.images[0]
  const stock = productStock(product)
  const soldOut = isSoldOut(product)
  const discount = discountPercent(product)
  const colorAvailable = colorHasStock(product, color)
  const sizeMap = useMemo(() => sizeStockMap(product, color), [product, color])
  const selectedStock = size ? variantStock(product, color, size) : 0
  const maxQty = Math.max(1, Math.min(10, selectedStock || 1))
  const lineTotal = product.price * qty
  const footwear = isFootwear(product)
  const showSizeGuide = hasSizeGuide(product)
  const isBundle = product.is_bundle

  const bundleParts = useMemo(
    () =>
      (product.bundle_items ?? [])
        .map((entry) => {
          const component = products.find((item) => item.id === entry.productId)
          return component ? { component, qty: entry.qty } : null
        })
        .filter((entry): entry is { component: Product; qty: number } => Boolean(entry)),
    [product.bundle_items, products],
  )

  const otherDepartments = related.filter((item) => item.department !== product.department)

  const chooseColor = (name: string) => {
    setColor(name)
    setQty(1)
    if (size && variantStock(product, name, size) < 1) setSize('')
    setSizeError(false)
  }

  const handleAdd = () => {
    const chosenSize = size || (product.sizes.length === 1 ? product.sizes[0] : '')
    if (!chosenSize) {
      setSizeError(true)
      toast.error('Choose a size first', {
        description: footwear ? 'Pick your EU size so we send the right pair.' : 'Pick an option to continue.',
      })
      return
    }
    if (!colorAvailable) {
      toast.error(`${product.name} is out of stock in ${color}.`, {
        description: 'Try another colour swatch.',
      })
      return
    }
    const result = addToCart(product, { size: chosenSize, color, qty })
    if (!result.ok) {
      toast.error('Could not add to bag', { description: result.error })
      return
    }
    toast.success(`${product.name} added to your bag`, {
      description: `${color} · ${chosenSize === 'One size' ? 'One size' : `Size ${chosenSize}`} · ${qty} × ${formatNaira(product.price)}`,
    })
    const rect = imageWrapRef.current?.getBoundingClientRect()
    if (rect) flyToCart(mainImage, rect)
    window.setTimeout(() => openCart(), reduce ? 0 : 480)
  }

  const addCompanion = () => {
    if (!companion) return
    const result = addDefaultToCart(companion)
    if (!result.ok) {
      toast.error('Could not add to bag', { description: result.error })
      return
    }
    toast.success(`${companion.name} added to your bag`, {
      description: `${result.variant.color} · ${result.variant.size === 'One size' ? 'One size' : `Size ${result.variant.size}`}`,
    })
  }

  const handleZoomMove = (event: MouseEvent<HTMLDivElement>) => {
    if (!zoom || reduce) return
    const rect = event.currentTarget.getBoundingClientRect()
    setZoomPos({
      x: Math.min(100, Math.max(0, ((event.clientX - rect.left) / rect.width) * 100)),
      y: Math.min(100, Math.max(0, ((event.clientY - rect.top) / rect.height) * 100)),
    })
  }

  const sizeLabel =
    product.sizes.length === 1 && product.sizes[0] === 'One size'
      ? 'Size'
      : footwear
        ? 'Size (EU)'
        : 'Size'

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
          <Link href={`/departments/${product.department}`} className="transition hover:text-pink-600">
            {meta.label}
          </Link>
          <ChevronRight className="size-3.5" aria-hidden="true" />
          <span aria-current="page" className="font-semibold text-ink">
            {product.name}
          </span>
        </nav>

        <div className="mt-6 grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
          <div>
            <div ref={imageWrapRef} className="relative">
              <div
                onMouseMove={handleZoomMove}
                onMouseLeave={() => setZoom(false)}
                className="relative aspect-square overflow-hidden rounded-4xl border-[3px] border-pink-100 bg-pink-50 shadow-[0_12px_0_-2px_#ffe0ee]"
              >
                <img
                  src={mainImage}
                  alt={`${product.name} in ${color}`}
                  className="size-full object-cover transition-transform duration-200 ease-out"
                  style={{
                    filter: color === 'Multicolor' ? undefined : colorFilter(color),
                    transform: zoom && !reduce ? 'scale(1.9)' : 'scale(1)',
                    transformOrigin: `${zoomPos.x}% ${zoomPos.y}%`,
                  }}
                  draggable={false}
                />

                {!soldOut ? (
                  <button
                    type="button"
                    onClick={() => setZoom((value) => !value)}
                    aria-pressed={zoom}
                    aria-label={zoom ? 'Zoom out of product image' : 'Zoom in on product image'}
                    className="absolute bottom-4 right-4 inline-flex h-10 items-center gap-2 rounded-full border-2 border-pink-200 bg-white/95 px-4 text-xs font-bold text-ink shadow-[0_3px_0_#ffc9e1] backdrop-blur transition hover:bg-pink-50"
                  >
                    <ZoomIn className="size-4" aria-hidden="true" />
                    {zoom ? 'Zoom out' : 'Zoom in'}
                  </button>
                ) : null}
              </div>

              <div className="pointer-events-none absolute left-4 top-4 flex flex-col items-start gap-2">
                {product.featured && !soldOut ? (
                  <span className="sticker -rotate-3 rounded-full bg-pink-500 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-white">
                    Best seller
                  </span>
                ) : null}
                {discount > 0 ? (
                  <span className="rotate-[-2deg] rounded-full bg-pink-600 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-white shadow-[0_4px_0_#b81e61]">
                    {isBundle ? `Bundle · save ${discount}%` : `Save ${discount}%`}
                  </span>
                ) : null}
              </div>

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
                    onClick={() => {
                      setImageIndex(index)
                      setZoom(false)
                    }}
                    aria-label={`Show image ${index + 1} of ${product.images.length}`}
                    aria-pressed={imageIndex === index}
                    className={cn(
                      'overflow-hidden rounded-2xl border-[3px] bg-pink-50 transition',
                      imageIndex === index ? 'border-pink-500' : 'border-pink-100 hover:border-pink-300',
                    )}
                  >
                    <img
                      src={image}
                      alt=""
                      loading="lazy"
                      className="size-20 object-cover"
                      style={{ filter: color === 'Multicolor' ? undefined : colorFilter(color) }}
                    />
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
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href={`/departments/${product.department}`}
                className={cn(
                  'inline-flex rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider',
                  meta.badge,
                )}
              >
                {meta.label}
              </Link>
              <span className="rounded-full border-2 border-pink-100 bg-white px-3 py-0.5 text-[11px] font-bold text-ink-soft">
                Brand: {product.brand}
              </span>
              <span className="rounded-full border-2 border-pink-100 bg-white px-3 py-0.5 text-[11px] font-semibold text-ink-soft">
                {product.subcategory} · {GENDER_LABELS[product.gender]}
              </span>
            </div>

            <h1 className="mt-3 text-4xl font-bold leading-[1.05] text-ink md:text-5xl">
              {product.name}
            </h1>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <p className="font-display text-3xl font-bold text-ink">{formatNaira(product.price)}</p>
              {product.compare_at_price && product.compare_at_price > product.price ? (
                <p className="text-lg font-semibold text-ink-soft line-through">
                  {formatNaira(product.compare_at_price)}
                </p>
              ) : null}
              {soldOut ? (
                <span className="rounded-full border-2 border-[#f3b0a8] bg-bad-bg px-3 py-1 text-xs font-bold uppercase tracking-wider text-bad">
                  Sold out
                </span>
              ) : stock <= 10 ? (
                <span className="rounded-full bg-pink-500 px-3 py-1 text-xs font-bold text-white shadow-[0_3px_0_#b81e61]">
                  Only {stock} left
                </span>
              ) : (
                <span className="rounded-full border-2 border-[#9fe0b5] bg-ok-bg px-3 py-1 text-xs font-bold uppercase tracking-wider text-ok">
                  In stock
                </span>
              )}
            </div>

            <p className="mt-4 text-base leading-relaxed text-ink-soft">{product.description}</p>

            {isBundle && bundleParts.length > 0 ? (
              <div className="mt-5 rounded-3xl border-2 border-pink-100 bg-cream p-4">
                <p className="text-sm font-bold text-ink">What&apos;s in this bundle</p>
                <ul className="mt-3 space-y-2.5">
                  {bundleParts.map(({ component, qty: partQty }) => (
                    <li key={component.id} className="flex items-center gap-3">
                      <img
                        src={component.images[0]}
                        alt=""
                        className="size-12 shrink-0 rounded-xl border-2 border-white bg-pink-50 object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <Link
                          href={`/product/${component.slug}`}
                          className="block truncate text-sm font-bold text-ink transition hover:text-pink-600"
                        >
                          {component.name}
                        </Link>
                        <p className="text-xs text-ink-soft">
                          {qty > 1 ? `${partQty * qty} in this order · ` : `${partQty} included · `}
                          {formatNaira(component.price)} each
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-xs text-ink-soft">
                  Pick your size for the clog at checkout and we will match the rest of the set to it.
                </p>
              </div>
            ) : null}

            <fieldset className="mt-7">
              <legend className="text-sm font-bold text-ink">
                Colour: <span className="font-semibold text-ink-soft">{color}</span>
              </legend>
              <div className="mt-3 flex flex-wrap gap-3">
                {product.colors.map((name) => {
                  const available = colorHasStock(product, name)
                  return (
                    <button
                      key={name}
                      type="button"
                      onClick={() => chooseColor(name)}
                      aria-label={`Choose ${name}${available ? '' : ' (out of stock)'}`}
                      aria-pressed={color === name}
                      title={available ? name : `${name} — out of stock`}
                      className={cn(
                        'grid size-11 place-items-center rounded-full border-2 transition-transform hover:scale-105',
                        color === name
                          ? 'border-pink-500 ring-2 ring-pink-200 ring-offset-2 ring-offset-white'
                          : 'border-white shadow-[0_0_0_2px_#ffd3e5]',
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
              {!colorAvailable ? (
                <p role="status" className="mt-2 text-sm font-semibold text-destructive">
                  {color} is out of stock right now. Try another colour.
                </p>
              ) : null}
            </fieldset>

            <fieldset className="mt-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <legend className="text-sm font-bold text-ink">
                  {sizeLabel}{' '}
                  {size ? <span className="font-semibold text-ink-soft">· {size}</span> : null}
                </legend>
                {showSizeGuide ? (
                  <button
                    type="button"
                    onClick={() => setSizeGuideOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold text-pink-600 transition hover:bg-pink-50"
                  >
                    <Ruler className="size-4" aria-hidden="true" />
                    Size guide
                  </button>
                ) : null}
              </div>
              <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label={sizeLabel}>
                {product.sizes.map((value) => {
                  const available = (sizeMap[value] ?? 0) > 0
                  const selected = size === value
                  return (
                    <button
                      key={value}
                      type="button"
                      disabled={!available}
                      onClick={() => {
                        setSize(value)
                        setQty(1)
                        setSizeError(false)
                      }}
                      aria-pressed={selected}
                      aria-label={
                        available
                          ? `${value === 'One size' ? 'One size' : `Size ${value}`}, ${sizeMap[value]} in stock`
                          : `${value === 'One size' ? 'One size' : `Size ${value}`} is out of stock in ${color}`
                      }
                      title={available ? undefined : `Out of stock in ${color}`}
                      className={cn(
                        'h-11 min-w-14 rounded-full border-2 px-4 text-sm font-bold transition',
                        selected
                          ? 'border-pink-500 bg-pink-500 text-white shadow-[0_4px_0_#b81e61]'
                          : available
                            ? 'border-pink-200 bg-white text-ink hover:bg-pink-50'
                            : 'cursor-not-allowed border-pink-100 bg-cream text-ink-soft/55 line-through',
                      )}
                    >
                      {value === 'One size' ? 'One size' : value}
                    </button>
                  )
                })}
              </div>
              {sizeError ? (
                <p role="alert" className="mt-2 text-sm font-semibold text-destructive">
                  Choose a size before adding to your bag.
                </p>
              ) : size && selectedStock > 0 ? (
                <p className="mt-2 text-xs text-ink-soft">
                  {selectedStock <= 5
                    ? `Only ${selectedStock} left in ${color}, size ${size}.`
                    : `In stock in ${color}, size ${size}.`}
                  {footwear ? ' Runs true to size.' : ''}
                </p>
              ) : (
                <p className="mt-2 text-xs text-ink-soft">
                  {product.sizes.length === 1
                    ? 'This item comes in one size.'
                    : footwear
                      ? 'Crossed-out sizes are out of stock in the selected colour. Between sizes? Size down for a snug fit or message us on WhatsApp.'
                      : 'Pick the option that matches your fit.'}
                </p>
              )}
            </fieldset>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <div className="flex h-14 shrink-0 items-center justify-between gap-3 rounded-full border-2 border-pink-200 bg-white px-2 shadow-[0_4px_0_#ffc9e1] sm:w-40">
                <button
                  type="button"
                  onClick={() => setQty((value) => Math.max(1, value - 1))}
                  disabled={qty <= 1 || soldOut}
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
                  disabled={qty >= maxQty || soldOut}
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
                ? 'This item is out of stock. Message us and we will let you know when it returns.'
                : 'No card needed. Pay by bank transfer at checkout, then upload your receipt so we can confirm your payment.'}
            </p>

            {companion ? (
              <div className="mt-5 flex flex-col gap-3 rounded-3xl border-2 border-dashed border-pink-200 bg-cream p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-center gap-3">
                  <img
                    src={companion.images[0]}
                    alt=""
                    className="size-14 shrink-0 rounded-2xl border-2 border-white bg-pink-50 object-cover"
                  />
                  <div className="min-w-0">
                    <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-pink-600">
                      <Sparkles className="size-3.5" aria-hidden="true" />
                      Frequently bought with
                    </p>
                    <Link
                      href={`/product/${companion.slug}`}
                      className="block truncate text-sm font-bold text-ink transition hover:text-pink-600"
                    >
                      {companion.name} · {formatNaira(companion.price)}
                    </Link>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={addCompanion}
                  className="btn-candy inline-flex h-10 shrink-0 items-center justify-center gap-1.5 px-4 text-xs"
                >
                  <Plus className="size-4" strokeWidth={3} aria-hidden="true" />
                  Add to bag
                </button>
              </div>
            ) : null}

            <a
              href={chatLink}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-pink-600 transition hover:text-pink-700"
            >
              <MessageCircle className="size-4" aria-hidden="true" />
              Ask about this item on WhatsApp
            </a>

            <div className="mt-7 rounded-3xl border-2 border-pink-100 bg-cream p-5">
              <h2 className="font-display text-lg font-semibold text-ink">Delivery &amp; returns</h2>
              <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-ink-soft">
                <li className="flex gap-2.5">
                  <Truck className="mt-0.5 size-4 shrink-0 text-pink-600" aria-hidden="true" />
                  Lagos and Abuja arrive in 1–3 working days. Every other state takes 3–5 working
                  days after payment is confirmed.
                </li>
                <li className="flex gap-2.5">
                  <Banknote className="mt-0.5 size-4 shrink-0 text-pink-600" aria-hidden="true" />
                  Delivery is {formatNaira(settings.delivery_fee)} flat, added at checkout. Orders
                  are packed once an admin confirms your uploaded receipt.
                </li>
                <li className="flex gap-2.5">
                  <RefreshCw className="mt-0.5 size-4 shrink-0 text-pink-600" aria-hidden="true" />
                  Wrong size? We accept a 3-day exchange on unworn items with the tag still attached.
                  Message us to arrange the swap, or return the item within 7 days for a refund.
                </li>
              </ul>
            </div>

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
                  From other departments
                </p>
                <h2 className="mt-2 text-3xl font-bold text-ink md:text-4xl">Complete the look</h2>
                <p className="mt-2 max-w-xl text-ink-soft">
                  {otherDepartments.length
                    ? `Finish the outfit with ${otherDepartments
                        .map((item) => DEPARTMENT_META[item.department].label.toLowerCase())
                        .filter((value, index, array) => array.indexOf(value) === index)
                        .join(' and ')}.`
                    : 'Pair it with another favourite from the shop.'}
                </p>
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

      {showSizeGuide ? (
        <Modal
          open={sizeGuideOpen}
          onOpenChange={setSizeGuideOpen}
          title={`${meta.label} size guide`}
          description="Measure your foot from heel to longest toe, then match it to the chart below."
          size="lg"
        >
          <div className="space-y-5">
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-ink-soft">Adult EU 36–46</h3>
              <div className="mt-2 overflow-hidden rounded-2xl border-2 border-pink-100">
                <table className="w-full text-left text-sm">
                  <caption className="sr-only">Adult footwear size conversion chart</caption>
                  <thead className="bg-cream text-xs uppercase tracking-wider text-ink-soft">
                    <tr>
                      <th scope="col" className="px-4 py-2.5 font-bold">EU</th>
                      <th scope="col" className="px-4 py-2.5 font-bold">UK</th>
                      <th scope="col" className="px-4 py-2.5 font-bold">US</th>
                      <th scope="col" className="px-4 py-2.5 font-bold">Foot length (cm)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {FOOTWEAR_SIZE_GUIDE.map((row) => (
                      <tr key={row.eu} className="border-t-2 border-pink-100">
                        <th scope="row" className="px-4 py-2 font-bold text-ink">{row.eu}</th>
                        <td className="px-4 py-2 text-ink-soft">{row.uk}</td>
                        <td className="px-4 py-2 text-ink-soft">{row.us}</td>
                        <td className="px-4 py-2 text-ink-soft">{row.cm}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {isKidsSizing(product) || product.gender === 'kids' ? (
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-ink-soft">Kids&apos; EU 24–34</h3>
                <div className="mt-2 overflow-hidden rounded-2xl border-2 border-pink-100">
                  <table className="w-full text-left text-sm">
                    <caption className="sr-only">Kids&apos; footwear size conversion chart</caption>
                    <thead className="bg-cream text-xs uppercase tracking-wider text-ink-soft">
                      <tr>
                        <th scope="col" className="px-4 py-2.5 font-bold">EU</th>
                        <th scope="col" className="px-4 py-2.5 font-bold">UK</th>
                        <th scope="col" className="px-4 py-2.5 font-bold">US</th>
                        <th scope="col" className="px-4 py-2.5 font-bold">Foot length (cm)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {KIDS_SIZE_GUIDE.map((row) => (
                        <tr key={row.eu} className="border-t-2 border-pink-100">
                          <th scope="row" className="px-4 py-2 font-bold text-ink">{row.eu}</th>
                          <td className="px-4 py-2 text-ink-soft">{row.uk}</td>
                          <td className="px-4 py-2 text-ink-soft">{row.us}</td>
                          <td className="px-4 py-2 text-ink-soft">{row.cm}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : null}

            <p className="rounded-2xl bg-cream px-4 py-3 text-xs leading-relaxed text-ink-soft">
              Clogs and slides are roomy: if you are between sizes, stay true to size for an easy
              fit or size down for a snugger one. Skechers run true to size. Still unsure? Send your
              usual size on WhatsApp and we will match it for you.
            </p>
            <button
              type="button"
              onClick={() => setSizeGuideOpen(false)}
              className="btn-pink h-11 w-full text-sm"
            >
              Got it
            </button>
          </div>
        </Modal>
      ) : null}
    </div>
  )
}
