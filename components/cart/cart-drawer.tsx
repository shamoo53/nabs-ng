'use client'

import { Dialog } from '@base-ui/react/dialog'
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react'
import Link from 'next/link'

import {
  cartCount,
  cartSubtotal,
  closeCart,
  openCart,
  removeFromCart,
  updateQty,
  useCart,
} from '@/lib/cart'
import { colorHex } from '@/lib/constants'
import { formatNaira } from '@/lib/format'
import { useDB } from '@/lib/store'
import { cn } from '@/lib/utils'

function QtyButton({
  label,
  onClick,
  disabled,
  children,
}: {
  label: string
  onClick: () => void
  disabled?: boolean
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className="grid size-8 place-items-center rounded-full border-2 border-pink-200 bg-white text-ink transition hover:bg-pink-50 active:translate-y-0.5 disabled:opacity-40"
    >
      {children}
    </button>
  )
}

export function CartDrawer() {
  const { items, open } = useCart()
  const db = useDB()
  const count = cartCount(items)
  const subtotal = cartSubtotal(items)
  const deliveryFee = db.settings.delivery_fee

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        if (next) openCart()
        else closeCart()
      }}
    >
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-[60] bg-ink/45 backdrop-blur-[2px] duration-200 animate-in fade-in-0" />
        <Dialog.Popup
          className={cn(
            'fixed inset-y-0 right-0 z-[61] flex w-full max-w-md flex-col border-l-[3px] border-pink-100 bg-white shadow-[-24px_0_60px_-30px_rgba(42,18,32,0.55)] outline-none duration-300 animate-in slide-in-from-right',
          )}
        >
          <header className="flex items-center justify-between gap-3 border-b-2 border-pink-100 px-5 py-4">
            <div>
              <Dialog.Title className="font-display text-2xl font-semibold text-ink">
                Your bag
              </Dialog.Title>
              <Dialog.Description className="text-sm text-ink-soft">
                {count === 0
                  ? 'Nothing in here yet.'
                  : `${count} item${count === 1 ? '' : 's'} ready for checkout.`}
              </Dialog.Description>
            </div>
            <Dialog.Close
              aria-label="Close cart"
              className="grid size-10 place-items-center rounded-full border-2 border-pink-200 bg-white text-ink transition hover:bg-pink-50"
            >
              <X className="size-5" aria-hidden="true" />
            </Dialog.Close>
          </header>

          {items.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-5 px-8 text-center">
              <div className="grid size-32 place-items-center rounded-full bg-pink-50 shadow-[inset_0_3px_0_#fff]">
                <ShoppingBag className="size-12 text-pink-300" strokeWidth={2} aria-hidden="true" />
              </div>
              <div>
                <p className="font-display text-2xl font-semibold text-ink">Your bag is empty</p>
                <p className="mt-1 text-sm text-ink-soft">
                  Clogs, slides and charms are waiting. Pick a colour you love and come back.
                </p>
              </div>
              <Link
                href="/shop"
                onClick={closeCart}
                className="btn-pink inline-flex h-12 items-center gap-2 px-6 text-sm"
              >
                Browse the shop
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          ) : (
            <>
              <ul className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
                {items.map((item) => (
                  <li
                    key={item.key}
                    className="flex gap-3 rounded-3xl border-2 border-pink-100 bg-white p-3 shadow-[inset_0_2px_0_#fff,0_4px_0_-1px_#ffe0ee]"
                  >
                    <Link
                      href={`/product/${item.slug}`}
                      onClick={closeCart}
                      className="shrink-0 rounded-2xl focus-visible:outline-offset-4"
                      aria-label={`View ${item.name}`}
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="size-20 rounded-2xl border-2 border-pink-100 bg-pink-50 object-cover"
                      />
                    </Link>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/product/${item.slug}`}
                          onClick={closeCart}
                          className="font-display text-base font-semibold leading-tight text-ink hover:text-pink-600"
                        >
                          {item.name}
                        </Link>
                        <button
                          type="button"
                          aria-label={`Remove ${item.name} from bag`}
                          onClick={() => removeFromCart(item.key)}
                          className="rounded-full p-1.5 text-ink-soft transition hover:bg-pink-50 hover:text-pink-600"
                        >
                          <Trash2 className="size-4" aria-hidden="true" />
                        </button>
                      </div>
                      <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-ink-soft">
                        <span className="inline-flex items-center gap-1">
                          <span
                            className="size-3 rounded-full border border-black/10"
                            style={{ backgroundColor: colorHex(item.color) }}
                            aria-hidden="true"
                          />
                          {item.color}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>Size {item.size}</span>
                      </p>
                      <div className="mt-2 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <QtyButton
                            label={`Decrease quantity of ${item.name}`}
                            onClick={() => updateQty(item.key, item.qty - 1)}
                          >
                            <Minus className="size-3.5" strokeWidth={3} aria-hidden="true" />
                          </QtyButton>
                          <span className="w-5 text-center text-sm font-bold" aria-live="polite">
                            {item.qty}
                          </span>
                          <QtyButton
                            label={`Increase quantity of ${item.name}`}
                            onClick={() => updateQty(item.key, item.qty + 1)}
                            disabled={item.qty >= 10}
                          >
                            <Plus className="size-3.5" strokeWidth={3} aria-hidden="true" />
                          </QtyButton>
                        </div>
                        <p className="font-display text-base font-semibold text-ink">
                          {formatNaira(item.price * item.qty)}
                        </p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              <footer className="border-t-2 border-pink-100 bg-cream px-5 py-5">
                <dl className="space-y-1.5 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-ink-soft">Subtotal</dt>
                    <dd className="font-semibold text-ink">{formatNaira(subtotal)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-ink-soft">Delivery</dt>
                    <dd className="font-semibold text-ink">{formatNaira(deliveryFee)}</dd>
                  </div>
                  <div className="flex items-baseline justify-between border-t-2 border-dashed border-pink-200 pt-2">
                    <dt className="font-display text-lg font-semibold text-ink">Total</dt>
                    <dd className="font-display text-2xl font-bold text-pink-600">
                      {formatNaira(subtotal + deliveryFee)}
                    </dd>
                  </div>
                </dl>
                <Link
                  href="/checkout"
                  onClick={closeCart}
                  className="btn-pink mt-4 flex h-13 w-full items-center justify-center gap-2 text-base"
                >
                  Checkout
                  <ArrowRight className="size-5" aria-hidden="true" />
                </Link>
                <p className="mt-3 text-center text-xs text-ink-soft">
                  Pay by bank transfer and upload your receipt. We confirm before dispatch.
                </p>
              </footer>
            </>
          )}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
