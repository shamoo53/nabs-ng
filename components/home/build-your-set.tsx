'use client'

import { Check, ShoppingBag } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { useMemo, useState } from 'react'
import { toast } from 'sonner'

import { Reveal } from '@/components/reveal'
import { addDefaultToCart, openCart } from '@/lib/cart'
import { isSoldOut, productStock } from '@/lib/catalog'
import { formatNaira } from '@/lib/format'
import { useDB } from '@/lib/store'
import type { Product } from '@/lib/types'
import { cn } from '@/lib/utils'

interface PickerConfig {
  key: 'clogs' | 'bags' | 'socks'
  step: string
  label: string
  hint: string
}

const PICKERS: PickerConfig[] = [
  { key: 'clogs', step: 'Step 1', label: 'Pick a clog', hint: 'Classic or platform, your call.' },
  { key: 'bags', step: 'Step 2', label: 'Add a bag', hint: 'Something rubbery and roomy.' },
  { key: 'socks', step: 'Step 3', label: 'Finish with socks', hint: 'Soft, cushioned and ready.' },
]

function candidatesFor(products: Product[], key: PickerConfig['key']) {
  return products
    .filter(
      (product) =>
        product.department === key &&
        !product.is_bundle &&
        !isSoldOut(product) &&
        !(key === 'clogs' && product.subcategory === 'Jibbitz charms'),
    )
    .sort((a, b) => Number(b.featured) - Number(a.featured) || productStock(b) - productStock(a))
    .slice(0, 4)
}

export function BuildYourSet() {
  const { products } = useDB()
  const reduce = useReducedMotion()
  const [picked, setPicked] = useState<Record<string, string>>({})

  const options = useMemo(
    () => ({
      clogs: candidatesFor(products, 'clogs'),
      bags: candidatesFor(products, 'bags'),
      socks: candidatesFor(products, 'socks'),
    }),
    [products],
  )

  const selection = PICKERS.map((picker) => {
    const list = options[picker.key]
    const chosen = list.find((product) => product.id === picked[picker.key]) ?? list[0]
    return chosen ?? null
  }).filter((product): product is Product => Boolean(product))

  const total = selection.reduce((sum, product) => sum + product.price, 0)
  const compareTotal = selection.reduce(
    (sum, product) => sum + (product.compare_at_price ?? product.price),
    0,
  )
  const saving = compareTotal - total

  const addAll = () => {
    if (selection.length !== PICKERS.length) {
      toast.error('One of the picks is out of stock', {
        description: 'Choose another option to finish your set.',
      })
      return
    }
    let added = 0
    for (const product of selection) {
      const result = addDefaultToCart(product)
      if (result.ok) added += 1
    }
    if (added < selection.length) {
      toast.error('Some items could not be added', {
        description: 'One pick just sold out. Check your bag and try again.',
      })
      return
    }
    toast.success('Your set is in the bag', {
      description: `${added} items · ${formatNaira(total)}`,
      duration: 2800,
    })
    openCart()
  }

  return (
    <section className="bg-pink-50 py-14 md:py-20" aria-labelledby="build-set-heading">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="font-display text-sm font-semibold uppercase tracking-[0.2em] text-pink-500">
            Build your set
          </p>
          <h2 id="build-set-heading" className="mt-2 text-3xl font-bold text-ink md:text-5xl">
            One clog, one bag, one pair of socks
          </h2>
          <p className="mt-3 text-ink-soft">
            Mix and match across departments. The total updates as you pick, and one tap drops the
            whole set in your bag.
          </p>
        </Reveal>

        <div className="mt-9 grid gap-5 md:grid-cols-3">
          {PICKERS.map((picker, pickerIndex) => {
            const list = options[picker.key]
            const selected = selection.find((product) => product.department === picker.key)
            return (
              <Reveal key={picker.key} delay={pickerIndex * 0.07} className="h-full">
                <fieldset className="flex h-full flex-col rounded-[2rem] border-[3px] border-pink-100 bg-white p-5 shadow-[inset_0_2px_0_#fff,0_8px_0_-2px_#ffe0ee]">
                  <legend className="sr-only">{picker.label}</legend>
                  <p className="text-xs font-bold uppercase tracking-wider text-pink-600">
                    {picker.step}
                  </p>
                  <h3 className="mt-1 font-display text-xl font-semibold text-ink">{picker.label}</h3>
                  <p className="mt-0.5 text-sm text-ink-soft">{picker.hint}</p>

                  {list.length === 0 ? (
                    <p className="mt-4 rounded-2xl bg-cream px-4 py-4 text-sm text-ink-soft">
                      Nothing in stock here right now.
                    </p>
                  ) : (
                    <div className="mt-4 grid gap-2">
                      {list.map((product) => {
                        const active = selected?.id === product.id
                        return (
                          <button
                            key={product.id}
                            type="button"
                            onClick={() => setPicked((value) => ({ ...value, [picker.key]: product.id }))}
                            aria-pressed={active}
                            className={cn(
                              'flex items-center gap-3 rounded-2xl border-2 p-2 text-left transition',
                              active
                                ? 'border-pink-500 bg-pink-50 shadow-[0_3px_0_#ffc9e1]'
                                : 'border-pink-100 bg-white hover:border-pink-200 hover:bg-cream',
                            )}
                          >
                            <img
                              src={product.images[0]}
                              alt=""
                              className="size-14 shrink-0 rounded-xl border-2 border-white bg-pink-50 object-cover"
                              loading="lazy"
                            />
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-sm font-bold text-ink">
                                {product.name}
                              </span>
                              <span className="block text-xs text-ink-soft">
                                {formatNaira(product.price)}
                                {product.sizes.length > 1 && product.sizes.includes('40')
                                  ? ' · adult sizes'
                                  : product.sizes.length > 1
                                    ? ' · ' + product.sizes.join('/')
                                    : ' · ' + product.sizes[0]}
                              </span>
                            </span>
                            <span
                              className={cn(
                                'grid size-6 shrink-0 place-items-center rounded-full border-2',
                                active
                                  ? 'border-pink-500 bg-pink-500 text-white'
                                  : 'border-pink-200 bg-white text-transparent',
                              )}
                              aria-hidden="true"
                            >
                              <Check className="size-3.5" strokeWidth={3} />
                            </span>
                          </button>
                        )
                      })}
                    </div>
                  )}
                </fieldset>
              </Reveal>
            )
          })}
        </div>

        <Reveal delay={0.1}>
          <div className="mt-6 flex flex-col items-stretch gap-4 rounded-[2rem] border-[3px] border-pink-200 bg-white p-5 shadow-[0_8px_0_-2px_#ffc9e1] sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-ink-soft">Set total</p>
              <motion.p
                key={total}
                initial={reduce ? false : { scale: 0.96, opacity: 0.6 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 400, damping: 24 }}
                className="font-display text-3xl font-bold text-ink md:text-4xl"
                aria-live="polite"
              >
                {formatNaira(total)}
              </motion.p>
              <p className="mt-1 text-sm text-ink-soft">
                {selection.length === PICKERS.length
                  ? saving > 0
                    ? `You save ${formatNaira(saving)} against buying separately.`
                    : 'Three picks, one delivery fee.'
                  : 'Pick one from each step to complete the set.'}
              </p>
            </div>
            <button
              type="button"
              onClick={addAll}
              disabled={selection.length !== PICKERS.length}
              className="btn-pink inline-flex h-14 shrink-0 items-center justify-center gap-2 px-7 text-base"
            >
              <ShoppingBag className="size-5" aria-hidden="true" />
              Add all to cart
            </button>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
