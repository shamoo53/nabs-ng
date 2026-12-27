'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft, ArrowRight, Check, Loader2, ShieldCheck, ShoppingBag } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import Link from 'next/link'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'

import { ConfettiBurst } from '@/components/confetti'
import { CopyButton } from '@/components/copy-button'
import { ReceiptUploader } from '@/components/receipt-uploader'
import { StatusBadge } from '@/components/status-badge'
import { cartSubtotal, clearCart, useCart } from '@/lib/cart'
import { NIGERIAN_STATES } from '@/lib/constants'
import { formatNaira } from '@/lib/format'
import { grantOrderAccess } from '@/lib/order-access'
import { checkoutSchema, type CheckoutFormValues } from '@/lib/schemas'
import { createOrder, reserveOrderCode, type CheckoutDetails } from '@/lib/store'
import { useDB } from '@/lib/store'
import type { Order, OrderStatus } from '@/lib/types'
import type { PreparedReceipt } from '@/lib/receipt'
import { cn } from '@/lib/utils'

type Step = 'details' | 'payment' | 'success'

const STEPS: { id: Step; label: string }[] = [
  { id: 'details', label: 'Your details' },
  { id: 'payment', label: 'Payment & receipt' },
  { id: 'success', label: 'Order placed' },
]

const slideVariants = {
  enter: (direction: number) => ({ x: direction >= 0 ? 36 : -36, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (direction: number) => ({ x: direction >= 0 ? -36 : 36, opacity: 0 }),
}

interface SummaryLine {
  key: string
  name: string
  image: string
  size: string
  color: string
  qty: number
  price: number
}

function OrderSummaryCard({
  lines,
  subtotal,
  deliveryFee,
  total,
  status,
}: {
  lines: SummaryLine[]
  subtotal: number
  deliveryFee: number
  total: number
  status?: OrderStatus
}) {
  return (
    <div className="rounded-4xl border-[3px] border-pink-100 bg-white p-5 shadow-[inset_0_2px_0_#fff,0_10px_0_-2px_#ffe0ee] md:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-2xl font-semibold text-ink">Order summary</h2>
        {status ? <StatusBadge status={status} /> : null}
      </div>

      <ul className="mt-4 space-y-3">
        {lines.map((line) => (
          <li key={line.key} className="flex items-center gap-3">
            <img
              src={line.image}
              alt=""
              className="size-14 shrink-0 rounded-2xl border-2 border-pink-100 bg-pink-50 object-cover"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-ink">{line.name}</p>
              <p className="text-xs text-ink-soft">
                {line.color} · Size {line.size} · Qty {line.qty}
              </p>
            </div>
            <p className="shrink-0 text-sm font-bold text-ink">{formatNaira(line.price * line.qty)}</p>
          </li>
        ))}
      </ul>

      <dl className="mt-4 space-y-1.5 border-t-2 border-dashed border-pink-200 pt-4 text-sm">
        <div className="flex justify-between">
          <dt className="text-ink-soft">Subtotal</dt>
          <dd className="font-semibold text-ink">{formatNaira(subtotal)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-ink-soft">Delivery</dt>
          <dd className="font-semibold text-ink">{formatNaira(deliveryFee)}</dd>
        </div>
        <div className="flex items-baseline justify-between border-t-2 border-pink-100 pt-2">
          <dt className="font-display text-lg font-semibold text-ink">Total</dt>
          <dd className="font-display text-3xl font-bold text-pink-600">{formatNaira(total)}</dd>
        </div>
      </dl>

      <p className="mt-4 rounded-2xl bg-cream px-4 py-3 text-xs leading-relaxed text-ink-soft">
        Pay by bank transfer. Upload your receipt and a human confirms your payment before your
        order is dispatched.
      </p>
    </div>
  )
}

function Field({
  id,
  label,
  error,
  hint,
  children,
  className,
}: {
  id: string
  label: string
  error?: string
  hint?: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-bold text-ink">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-xs font-semibold text-destructive">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-ink-soft">
          {hint}
        </p>
      ) : null}
    </div>
  )
}

function DetailsForm({
  defaults,
  initialName,
  initialEmail,
  onContinue,
}: {
  defaults: CheckoutDetails | null
  initialName: string
  initialEmail: string
  onContinue: (details: CheckoutDetails) => void
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      customer_name: defaults?.customer_name ?? initialName,
      phone: defaults?.phone ?? '',
      email: defaults?.email ?? initialEmail,
      address: defaults?.address ?? '',
      city: defaults?.city ?? '',
      state: defaults?.state ?? '',
      note: defaults?.note ?? '',
    },
    mode: 'onTouched',
  })

  return (
    <form noValidate onSubmit={handleSubmit((values) => onContinue(values))}>
      <div>
        <h2 className="font-display text-2xl font-semibold text-ink">Where should we send it?</h2>
        <p className="mt-1 text-sm text-ink-soft">
          We use these details to confirm your payment on WhatsApp and to deliver your order.
        </p>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <Field id="customer_name" label="Full name" error={errors.customer_name?.message}>
          <input
            id="customer_name"
            type="text"
            autoComplete="name"
            placeholder="e.g. Adaeze Okafor"
            className="field-input h-12 w-full px-4 text-sm"
            aria-invalid={Boolean(errors.customer_name)}
            aria-describedby={errors.customer_name ? 'customer_name-error' : undefined}
            {...register('customer_name')}
          />
        </Field>

        <Field id="phone" label="Phone (WhatsApp)" error={errors.phone?.message}>
          <input
            id="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="0803 123 4567"
            className="field-input h-12 w-full px-4 text-sm"
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? 'phone-error' : undefined}
            {...register('phone')}
          />
        </Field>

        <Field
          id="email"
          label="Email address"
          error={errors.email?.message}
          hint="Used to look up your order later, so use one you can access."
          className="sm:col-span-2"
        >
          <input
            id="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="you@example.com"
            className="field-input h-12 w-full px-4 text-sm"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'email-error' : 'email-hint'}
            {...register('email')}
          />
        </Field>

        <Field
          id="address"
          label="Delivery address"
          error={errors.address?.message}
          hint="Street, house number and a landmark that helps the rider find you."
          className="sm:col-span-2"
        >
          <textarea
            id="address"
            autoComplete="street-address"
            rows={2}
            placeholder="e.g. 14B Adeola Odeku Street, beside the pink kiosk, Victoria Island"
            className="field-input w-full px-4 py-3 text-sm"
            aria-invalid={Boolean(errors.address)}
            aria-describedby={errors.address ? 'address-error' : 'address-hint'}
            {...register('address')}
          />
        </Field>

        <Field id="city" label="City / area" error={errors.city?.message}>
          <input
            id="city"
            type="text"
            autoComplete="address-level2"
            placeholder="e.g. Surulere"
            className="field-input h-12 w-full px-4 text-sm"
            aria-invalid={Boolean(errors.city)}
            aria-describedby={errors.city ? 'city-error' : undefined}
            {...register('city')}
          />
        </Field>

        <Field id="state" label="State" error={errors.state?.message}>
          <select
            id="state"
            autoComplete="address-level1"
            className="field-input h-12 w-full px-3 text-sm"
            aria-invalid={Boolean(errors.state)}
            aria-describedby={errors.state ? 'state-error' : undefined}
            {...register('state')}
          >
            <option value="">Choose your state</option>
            {NIGERIAN_STATES.map((state) => (
              <option key={state} value={state}>
                {state}
              </option>
            ))}
          </select>
        </Field>

        <Field
          id="note"
          label="Delivery note (optional)"
          error={errors.note?.message}
          hint="Gift wrap, gate colour, best time to call — anything that helps."
          className="sm:col-span-2"
        >
          <textarea
            id="note"
            rows={2}
            placeholder="e.g. Call me when the rider is at the gate."
            className="field-input w-full px-4 py-3 text-sm"
            aria-invalid={Boolean(errors.note)}
            aria-describedby={errors.note ? 'note-error' : 'note-hint'}
            {...register('note')}
          />
        </Field>
      </div>

      <button type="submit" className="btn-pink mt-6 inline-flex h-14 w-full items-center justify-center gap-2 text-base">
        Continue to payment
        <ArrowRight className="size-5" aria-hidden="true" />
      </button>
    </form>
  )
}

export function CheckoutFlow() {
  const { items } = useCart()
  const { settings, session } = useDB()
  const reduce = useReducedMotion()

  const [step, setStep] = useState<Step>('details')
  const [direction, setDirection] = useState(1)
  const [details, setDetails] = useState<CheckoutDetails | null>(null)
  const [orderCode, setOrderCode] = useState('')
  const [receipt, setReceipt] = useState<PreparedReceipt | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [createdOrder, setCreatedOrder] = useState<Order | null>(null)

  const subtotal = cartSubtotal(items)
  const deliveryFee = settings.delivery_fee
  const total = subtotal + deliveryFee
  const isEmpty = items.length === 0 && step !== 'success'

  const go = (next: Step, dir: number) => {
    setDirection(dir)
    setStep(next)
  }

  const summaryLines: SummaryLine[] =
    step === 'success' && createdOrder
      ? createdOrder.items.map((item) => ({
          key: item.id,
          name: item.name,
          image: item.image,
          size: item.size,
          color: item.color,
          qty: item.qty,
          price: item.price,
        }))
      : items.map((item) => ({
          key: item.key,
          name: item.name,
          image: item.image,
          size: item.size,
          color: item.color,
          qty: item.qty,
          price: item.price,
        }))

  const shownSubtotal = step === 'success' && createdOrder ? createdOrder.subtotal : subtotal
  const shownDelivery = step === 'success' && createdOrder ? createdOrder.delivery_fee : deliveryFee
  const shownTotal = step === 'success' && createdOrder ? createdOrder.total : total
  const shownStatus: OrderStatus | undefined =
    step === 'success' && createdOrder ? createdOrder.status : undefined

  const handleDetails = (values: CheckoutDetails) => {
    setDetails(values)
    setOrderCode((current) => current || reserveOrderCode())
    go('payment', 1)
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
  }

  const submitOrder = () => {
    if (!details || !receipt || submitting) return
    setSubmitting(true)
    const result = createOrder({
      details,
      items,
      receipt: { url: receipt.url, name: receipt.name },
      userId: session?.role === 'customer' ? session.customerId ?? null : null,
      orderCode,
    })
    if (!result.ok) {
      setSubmitting(false)
      toast.error('We could not place your order', { description: result.error })
      return
    }
    grantOrderAccess(result.order.order_code)
    setCreatedOrder(result.order)
    clearCart()
    setSubmitting(false)
    go('success', 1)
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
  }

  if (isEmpty) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 md:px-8 md:py-24">
        <div className="rubber-card flex flex-col items-center gap-5 px-6 py-12 text-center">
          <span className="grid size-20 place-items-center rounded-full bg-pink-50 text-pink-400">
            <ShoppingBag className="size-9" aria-hidden="true" />
          </span>
          <div>
            <h1 className="text-3xl font-bold text-ink">Your bag is empty</h1>
            <p className="mt-2 text-ink-soft">
              Add a clog, bag, pair of Skechers or socks to your bag, then come back here to pay by transfer.
            </p>
          </div>
          <Link href="/shop" className="btn-pink inline-flex h-13 items-center gap-2 px-7 text-sm">
            Browse the shop
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    )
  }

  const stepIndex = STEPS.findIndex((item) => item.id === step)

  return (
    <div className="bg-cream">
      {step === 'success' ? <ConfettiBurst /> : null}
      <div className="mx-auto max-w-7xl px-4 py-8 md:px-8 md:py-12">
        <p className="font-display text-sm font-semibold uppercase tracking-[0.2em] text-pink-500">
          Checkout
        </p>
        <h1 className="mt-2 text-4xl font-bold text-ink md:text-5xl">
          {step === 'success' ? 'Order placed!' : 'Almost comfy!'}
        </h1>
        <p className="mt-2 max-w-2xl text-ink-soft">
          {step === 'success'
            ? 'Your receipt is with our team. Keep your order ID handy to track it.'
            : 'Two quick steps: your delivery details, then bank transfer and receipt upload.'}
        </p>

        <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1.12fr)_minmax(0,0.88fr)] lg:gap-8">
          <div className="order-2 lg:order-1">
            <ol className="flex flex-wrap items-center gap-2" aria-label="Checkout progress">
              {STEPS.map((item, index) => {
                const done = index < stepIndex
                const current = index === stepIndex
                return (
                  <li key={item.id} className="flex items-center gap-2">
                    <span
                      aria-current={current ? 'step' : undefined}
                      className={cn(
                        'inline-flex items-center gap-2 rounded-full border-2 px-3 py-1.5 text-xs font-bold transition',
                        done
                          ? 'border-pink-500 bg-pink-500 text-white'
                          : current
                            ? 'border-pink-500 bg-white text-pink-600'
                            : 'border-pink-100 bg-white text-ink-soft',
                      )}
                    >
                      <span
                        className={cn(
                          'grid size-5 place-items-center rounded-full text-[10px]',
                          done ? 'bg-white text-pink-600' : current ? 'bg-pink-500 text-white' : 'bg-pink-100 text-ink-soft',
                        )}
                      >
                        {done ? <Check className="size-3" strokeWidth={3.5} aria-hidden="true" /> : index + 1}
                      </span>
                      <span className="hidden sm:inline">{item.label}</span>
                      <span className="sr-only sm:hidden">
                        Step {index + 1} of {STEPS.length}: {item.label}
                      </span>
                    </span>
                    {index < STEPS.length - 1 ? (
                      <span
                        aria-hidden="true"
                        className={cn('h-0.5 w-5 rounded-full sm:w-8', index < stepIndex ? 'bg-pink-400' : 'bg-pink-100')}
                      />
                    ) : null}
                  </li>
                )
              })}
            </ol>

            <div className="mt-5 rounded-4xl border-[3px] border-pink-100 bg-white p-5 shadow-[inset_0_2px_0_#fff,0_10px_0_-2px_#ffe0ee] md:p-7">
              <AnimatePresence mode="wait" initial={false} custom={direction}>
                <motion.div
                  key={step}
                  custom={direction}
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: reduce ? 0.12 : 0.26, ease: 'easeOut' }}
                >
                  {step === 'details' ? (
                    <DetailsForm
                      defaults={details}
                      initialName={session?.role === 'customer' ? session.name : ''}
                      initialEmail={session?.role === 'customer' ? session.email : ''}
                      onContinue={handleDetails}
                    />
                  ) : null}

                  {step === 'payment' ? (
                    <div>
                      <h2 className="font-display text-2xl font-semibold text-ink">Pay by bank transfer</h2>
                      <p className="mt-1 text-sm text-ink-soft">
                        Transfer the exact total to the account below, then upload your receipt so we
                        can confirm it.
                      </p>

                      <div className="mt-5 rounded-3xl border-[3px] border-pink-200 bg-pink-50 p-5">
                        <p className="text-xs font-bold uppercase tracking-wider text-ink-soft">
                          Send exactly
                        </p>
                        <p className="font-display text-4xl font-bold text-pink-600">
                          {formatNaira(total)}
                        </p>
                        <p className="mt-1 text-sm text-ink-soft">
                          Include your order ID as the transfer narration so we match your payment
                          quickly.
                        </p>
                      </div>

                      <div className="mt-4 rounded-3xl border-2 border-pink-200 bg-cream p-4">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-pink-600">
                          Your order ID · use as narration
                        </p>
                        <div className="mt-1.5 flex flex-wrap items-center justify-between gap-3">
                          <p className="font-display text-3xl font-bold tracking-wide text-ink">
                            {orderCode}
                          </p>
                          <CopyButton value={orderCode} label="Order ID" />
                        </div>
                      </div>

                      <dl className="mt-4 space-y-2.5">
                        <div className="flex items-center justify-between gap-3 rounded-2xl border-2 border-pink-100 bg-white px-4 py-3">
                          <div className="min-w-0">
                            <dt className="text-[11px] font-bold uppercase tracking-wider text-ink-soft">Bank</dt>
                            <dd className="truncate text-sm font-semibold text-ink">{settings.bank_name}</dd>
                          </div>
                        </div>
                        <div className="flex items-center justify-between gap-3 rounded-2xl border-2 border-pink-100 bg-white px-4 py-3">
                          <div className="min-w-0">
                            <dt className="text-[11px] font-bold uppercase tracking-wider text-ink-soft">
                              Account number
                            </dt>
                            <dd className="truncate font-display text-xl font-bold tracking-wide text-ink">
                              {settings.account_number}
                            </dd>
                          </div>
                          <CopyButton value={settings.account_number} label="Account number" />
                        </div>
                        <div className="flex items-center justify-between gap-3 rounded-2xl border-2 border-pink-100 bg-white px-4 py-3">
                          <div className="min-w-0">
                            <dt className="text-[11px] font-bold uppercase tracking-wider text-ink-soft">
                              Account name
                            </dt>
                            <dd className="truncate text-sm font-semibold text-ink">{settings.account_name}</dd>
                          </div>
                        </div>
                        <div className="flex items-center justify-between gap-3 rounded-2xl border-2 border-pink-100 bg-white px-4 py-3">
                          <div className="min-w-0">
                            <dt className="text-[11px] font-bold uppercase tracking-wider text-ink-soft">
                              Amount
                            </dt>
                            <dd className="truncate font-display text-xl font-bold text-ink">
                              {formatNaira(total)}
                            </dd>
                          </div>
                          <CopyButton value={String(total)} label="Amount" />
                        </div>
                      </dl>

                      <div className="mt-6">
                        <h3 className="font-display text-xl font-semibold text-ink">Upload your receipt</h3>
                        <p className="mt-1 text-sm text-ink-soft">
                          A screenshot or photo of the transfer confirmation works best. Make sure the
                          amount and narration are visible.
                        </p>
                        <div className="mt-3">
                          <ReceiptUploader
                            onReady={setReceipt}
                            hint="Your receipt stays on this device in the demo preview."
                          />
                        </div>
                      </div>

                      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                        <button
                          type="button"
                          onClick={() => go('details', -1)}
                          disabled={submitting}
                          className="btn-candy inline-flex h-13 items-center justify-center gap-2 px-5 text-sm"
                        >
                          <ArrowLeft className="size-4" aria-hidden="true" />
                          Back
                        </button>
                        <button
                          type="button"
                          onClick={submitOrder}
                          disabled={!receipt || submitting}
                          aria-busy={submitting}
                          className="btn-pink inline-flex h-13 flex-1 items-center justify-center gap-2 px-5 text-base"
                        >
                          {submitting ? (
                            <Loader2 className="size-5 animate-spin" aria-hidden="true" />
                          ) : (
                            <ShieldCheck className="size-5" aria-hidden="true" />
                          )}
                          {submitting
                            ? 'Submitting your order…'
                            : receipt
                              ? `I have paid ${formatNaira(total)}`
                              : 'Upload your receipt to continue'}
                        </button>
                      </div>
                      <p className="mt-3 text-xs leading-relaxed text-ink-soft">
                        Double-check the amount and narration before you submit. Your order stays
                        Pending until a human confirms the transfer.
                      </p>
                    </div>
                  ) : null}

                  {step === 'success' && createdOrder ? (
                    <div className="flex flex-col items-center text-center">
                      <motion.div
                        initial={reduce ? { opacity: 0 } : { scale: 0.4, rotate: -12, opacity: 0 }}
                        animate={{ scale: 1, rotate: 0, opacity: 1 }}
                        transition={{ type: 'spring', stiffness: 300, damping: 16, delay: 0.08 }}
                        className="grid size-24 place-items-center rounded-full bg-pink-500 text-white shadow-[0_10px_0_#b81e61]"
                      >
                        <Check className="size-12" strokeWidth={3.5} aria-hidden="true" />
                      </motion.div>

                      <p className="mt-6 font-display text-sm font-semibold uppercase tracking-[0.2em] text-pink-500">
                        Payment received for review
                      </p>
                      <h2 className="mt-2 text-3xl font-bold text-ink md:text-4xl">
                        Thank you, {createdOrder.customer_name.split(' ')[0]}!
                      </h2>
                      <p className="mt-3 max-w-md text-sm leading-relaxed text-ink-soft md:text-base">
                        We have your receipt. Our team is checking the transfer and your order will
                        flip to Paid as soon as it lands — usually within a few minutes.
                      </p>

                      <div className="mt-6 w-full max-w-sm rounded-3xl border-2 border-pink-200 bg-cream p-4">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-ink-soft">
                          Your order ID
                        </p>
                        <p className="mt-1 font-display text-3xl font-bold tracking-wide text-ink">
                          {createdOrder.order_code}
                        </p>
                        <div className="mt-3 flex justify-center">
                          <CopyButton value={createdOrder.order_code} label="Order ID" />
                        </div>
                      </div>

                      <div className="mt-6 flex w-full flex-col gap-3 sm:flex-row sm:justify-center">
                        <Link
                          href={`/orders/${createdOrder.order_code}`}
                          className="btn-pink inline-flex h-13 items-center justify-center gap-2 px-6 text-base"
                        >
                          Track this order
                          <ArrowRight className="size-5" aria-hidden="true" />
                        </Link>
                        <Link
                          href="/shop"
                          className="btn-candy inline-flex h-13 items-center justify-center px-6 text-base"
                        >
                          Keep shopping
                        </Link>
                      </div>

                      <p className="mt-5 max-w-md text-xs leading-relaxed text-ink-soft">
                        If we cannot confirm the transfer, we will reject the receipt with a clear
                        reason. You can then upload a new receipt from your order page.
                      </p>
                    </div>
                  ) : null}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          <aside className="order-1 lg:order-2" aria-label="Order summary">
            <div className="lg:sticky lg:top-28">
              <OrderSummaryCard
                lines={summaryLines}
                subtotal={shownSubtotal}
                deliveryFee={shownDelivery}
                total={shownTotal}
                status={shownStatus}
              />
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}
