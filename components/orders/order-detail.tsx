'use client'

import {
  ArrowLeft,
  Check,
  CircleAlert,
  Clock,
  Download,
  FileText,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Receipt,
  ShoppingBag,
  Upload,
  UserRound,
  X,
} from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'

import { CopyButton } from '@/components/copy-button'
import { ReceiptUploader } from '@/components/receipt-uploader'
import { StatusBadge } from '@/components/status-badge'
import { DEPARTMENT_META, STATUS_META } from '@/lib/constants'
import { formatDate, formatNaira, whatsappLink } from '@/lib/format'
import { grantOrderAccess, hasOrderAccess } from '@/lib/order-access'
import { isPdfReceipt, type PreparedReceipt } from '@/lib/receipt'
import { findOrder, lookupOrders, refreshDB, resubmitReceipt, useDB } from '@/lib/store'
import type { AuditAction, AuditEntry, Order, Settings } from '@/lib/types'
import { cn } from '@/lib/utils'

const AUDIT_META: Record<AuditAction, { label: string; icon: typeof Check }> = {
  placed: { label: 'Order placed', icon: ShoppingBag },
  receipt_uploaded: { label: 'Receipt uploaded', icon: Receipt },
  receipt_reuploaded: { label: 'New receipt uploaded', icon: Receipt },
  approved: { label: 'Payment confirmed', icon: Check },
  rejected: { label: 'Receipt rejected', icon: X },
}

function Card({
  children,
  className,
  labelledBy,
}: {
  children: React.ReactNode
  className?: string
  labelledBy?: string
}) {
  return (
    <section
      aria-labelledby={labelledBy}
      className={cn(
        'rounded-4xl border-[3px] border-pink-100 bg-white p-5 shadow-[inset_0_2px_0_#fff,0_10px_0_-2px_#ffe0ee] md:p-6',
        className,
      )}
    >
      {children}
    </section>
  )
}

function TimelineItem({ entry, last }: { entry: AuditEntry; last: boolean }) {
  const meta = AUDIT_META[entry.action]
  const Icon = meta.icon
  const approved = entry.action === 'approved'
  const rejected = entry.action === 'rejected'

  return (
    <li className="relative flex gap-4 pb-6 last:pb-0">
      {!last ? (
        <span aria-hidden="true" className="absolute bottom-0 left-5 top-11 w-0.5 -translate-x-1/2 bg-pink-100" />
      ) : null}
      <span
        className={cn(
          'relative z-10 grid size-10 shrink-0 place-items-center rounded-full border-2',
          approved
            ? 'border-pink-500 bg-pink-500 text-white'
            : rejected
              ? 'border-ink bg-ink text-white'
              : 'border-pink-200 bg-white text-pink-600',
        )}
      >
        <Icon className="size-4" strokeWidth={3} aria-hidden="true" />
      </span>
      <div className="min-w-0 pt-1">
        <p className="text-sm font-bold text-ink">{meta.label}</p>
        <p className="text-xs text-ink-soft">
          {formatDate(entry.at)} · {entry.actor}
        </p>
        {entry.note && !rejected ? (
          <p className="mt-1 text-sm leading-relaxed text-ink-soft">{entry.note}</p>
        ) : null}
      </div>
    </li>
  )
}

function PendingItem({ reduce }: { reduce: boolean }) {
  return (
    <li className="relative flex gap-4">
      <span className="relative z-10 grid size-10 shrink-0 place-items-center rounded-full border-2 border-pink-300 bg-pink-50 text-pink-600">
        <Clock className="size-4" strokeWidth={3} aria-hidden="true" />
        {!reduce ? (
          <motion.span
            aria-hidden="true"
            className="absolute inset-0 rounded-full border-2 border-pink-400"
            animate={{ scale: [1, 1.5], opacity: [0.6, 0] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: 'easeOut' }}
          />
        ) : null}
      </span>
      <div className="min-w-0 pt-1">
        <p className="text-sm font-bold text-ink">Waiting for confirmation</p>
        <p className="text-xs text-ink-soft">
          A human is checking your transfer. This page refreshes automatically, so you can leave it
          open.
        </p>
      </div>
    </li>
  )
}

function VerifyGate({ code, onVerified }: { code: string; onVerified: () => void }) {
  const [value, setValue] = useState('')
  const [error, setError] = useState<string | null>(null)

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    if (value.trim().length < 5) {
      setError('Enter the email address or phone number you used at checkout.')
      return
    }
    const matches = lookupOrders(value, code)
    if (!matches.length) {
      setError('That email or phone does not match this order. Use the same one you entered at checkout.')
      return
    }
    grantOrderAccess(code)
    onVerified()
    toast.success('Order unlocked')
  }

  return (
    <div className="bg-cream">
      <div className="mx-auto max-w-xl px-4 py-12 md:px-8 md:py-16">
        <Card>
          <p className="font-display text-sm font-semibold uppercase tracking-[0.2em] text-pink-500">
            Order {code}
          </p>
          <h1 className="mt-2 text-3xl font-bold text-ink">Verify it&apos;s your order</h1>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">
            For your privacy, enter the email address or phone number you used at checkout and we
            will open this order for you.
          </p>
          <form onSubmit={submit} className="mt-5" noValidate>
            <label htmlFor="verify-identifier" className="mb-1.5 block text-sm font-bold text-ink">
              Email or phone used at checkout
            </label>
            <input
              id="verify-identifier"
              type="text"
              value={value}
              onChange={(event) => setValue(event.target.value)}
              placeholder="you@example.com or 0803 123 4567"
              className="field-input h-12 w-full px-4 text-sm"
              aria-invalid={Boolean(error)}
              aria-describedby={error ? 'verify-error' : undefined}
            />
            {error ? (
              <p id="verify-error" role="alert" className="mt-2 text-sm font-semibold text-destructive">
                {error}
              </p>
            ) : null}
            <button type="submit" className="btn-pink mt-4 inline-flex h-13 w-full items-center justify-center text-base">
              Open my order
            </button>
          </form>
          <Link
            href="/orders"
            className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-pink-600 transition hover:text-pink-700"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Look up a different order
          </Link>
        </Card>
      </div>
    </div>
  )
}

function OrderView({ order, settings }: { order: Order; settings: Settings }) {
  const reduce = useReducedMotion()
  const prevStatus = useRef(order.status)
  const [newReceipt, setNewReceipt] = useState<PreparedReceipt | null>(null)
  const [uploading, setUploading] = useState(false)

  useEffect(() => {
    const previous = prevStatus.current
    if (previous === order.status) return
    prevStatus.current = order.status
    if (order.status === 'paid') {
      toast.success('Payment confirmed!', {
        description: 'Your order is confirmed and being packed for delivery.',
        duration: 5000,
      })
    } else if (order.status === 'rejected') {
      toast.error('Receipt rejected', {
        description: 'Read the reason and upload a new receipt to try again.',
        duration: 5000,
      })
    }
  }, [order.status])

  const isPdf = isPdfReceipt({ url: order.receipt_url, name: order.receipt_name })
  const statusMeta = STATUS_META[order.status]

  const banner =
    order.status === 'paid'
      ? {
          icon: Check,
          title: statusMeta.customerLabel,
          text: `Payment confirmed${order.confirmed_by ? ` by ${order.confirmed_by}` : ''}${
            order.confirmed_at ? ` on ${formatDate(order.confirmed_at)}` : ''
          }. Your order is being packed for delivery.`,
        }
      : order.status === 'rejected'
        ? {
            icon: CircleAlert,
            title: statusMeta.customerLabel,
            text: 'We could not confirm this transfer. Read the reason below, then upload a new receipt so your order can go back into review.',
          }
        : {
            icon: Clock,
            title: statusMeta.customerLabel,
            text: 'We have your receipt and a human is checking the transfer. This page updates on its own — no need to refresh.',
          }
  const BannerIcon = banner.icon

  const handleReupload = () => {
    if (!newReceipt || uploading) return
    setUploading(true)
    const result = resubmitReceipt(order.order_code, { url: newReceipt.url, name: newReceipt.name })
    setUploading(false)
    if (!result.ok) {
      toast.error('Could not send your new receipt', { description: result.error })
      return
    }
    setNewReceipt(null)
    toast.success('New receipt sent for review', {
      description: 'We will confirm it or explain again shortly.',
    })
  }

  return (
    <div className="bg-cream">
      <div className="mx-auto max-w-6xl px-4 py-8 md:px-8 md:py-12">
        <Link
          href="/orders"
          className="inline-flex items-center gap-2 text-sm font-semibold text-ink-soft transition hover:text-pink-600"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          All orders
        </Link>

        <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-display text-sm font-semibold uppercase tracking-[0.2em] text-pink-500">
              Order tracking
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <h1 className="text-4xl font-bold text-ink md:text-5xl">{order.order_code}</h1>
              <StatusBadge status={order.status} celebrate className="translate-y-1" />
            </div>
            <p className="mt-2 text-sm text-ink-soft">
              Placed {formatDate(order.created_at)} · Status refreshes automatically every 10
              seconds
            </p>
          </div>
          <CopyButton value={order.order_code} label="Order code" />
        </div>

        <div className="mt-6 flex items-start gap-4 rounded-4xl border-[3px] border-pink-200 bg-pink-50 p-5">
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-pink-500 text-white shadow-[0_4px_0_#b81e61]">
            <BannerIcon className="size-6" strokeWidth={3} aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-display text-xl font-semibold text-ink">{banner.title}</h2>
            <p className="mt-1 text-sm leading-relaxed text-ink-soft">{banner.text}</p>
          </div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1.12fr_0.88fr]">
          <div className="space-y-6">
            {order.status === 'rejected' ? (
              <Card className="border-pink-300 bg-pink-50">
                <h2 className="font-display text-2xl font-semibold text-ink">
                  Let&apos;s fix this together
                </h2>
                <p className="mt-3 rounded-2xl border-2 border-pink-200 bg-white p-4 text-sm leading-relaxed text-ink">
                  <span className="font-bold">Reason from our team: </span>
                  {order.rejection_reason ?? 'We could not confirm the transfer.'}
                </p>
                <h3 className="mt-5 font-display text-xl font-semibold text-ink">
                  Upload a new receipt
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-ink-soft">
                  Send a receipt for a transfer of exactly{' '}
                  <span className="font-bold text-ink">{formatNaira(order.total)}</span> with{' '}
                  <span className="font-bold text-ink">{order.order_code}</span> as the narration.
                  Once uploaded, your order goes straight back into review.
                </p>
                <div className="mt-3">
                  <ReceiptUploader
                    onReady={setNewReceipt}
                    hint="Make sure the amount and narration are easy to read."
                  />
                </div>
                <button
                  type="button"
                  onClick={handleReupload}
                  disabled={!newReceipt || uploading}
                  aria-busy={uploading}
                  className="btn-pink mt-4 inline-flex h-13 w-full items-center justify-center gap-2 px-6 text-base sm:w-auto"
                >
                  {uploading ? (
                    <Loader2 className="size-5 animate-spin" aria-hidden="true" />
                  ) : (
                    <Upload className="size-5" aria-hidden="true" />
                  )}
                  {uploading ? 'Sending…' : 'Send new receipt for review'}
                </button>
              </Card>
            ) : null}

            <Card labelledBy="timeline-heading">
              <h2 id="timeline-heading" className="font-display text-2xl font-semibold text-ink">
                Order timeline
              </h2>
              <ol className="mt-5">
                {order.audit.map((entry, index) => (
                  <TimelineItem
                    key={entry.id}
                    entry={entry}
                    last={index === order.audit.length - 1 && order.status !== 'pending'}
                  />
                ))}
                {order.status === 'pending' ? <PendingItem reduce={Boolean(reduce)} /> : null}
              </ol>
            </Card>

            <Card labelledBy="receipt-heading">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 id="receipt-heading" className="font-display text-2xl font-semibold text-ink">
                  {order.status === 'rejected' ? 'Receipt we could not confirm' : 'Your receipt'}
                </h2>
                <a
                  href={order.receipt_url}
                  download={order.receipt_name}
                  className="btn-candy inline-flex h-10 items-center gap-2 px-4 text-xs"
                >
                  <Download className="size-4" aria-hidden="true" />
                  Download
                </a>
              </div>

              {isPdf ? (
                <div className="mt-4 flex items-center gap-3 rounded-3xl border-2 border-pink-100 bg-cream p-4">
                  <span className="grid size-14 shrink-0 place-items-center rounded-2xl border-2 border-pink-100 bg-white text-pink-500">
                    <FileText className="size-6" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-ink">{order.receipt_name}</p>
                    <p className="text-xs text-ink-soft">PDF receipt</p>
                  </div>
                  <a
                    href={order.receipt_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm font-bold text-pink-600 hover:underline"
                  >
                    Open PDF
                  </a>
                </div>
              ) : (
                <a
                  href={order.receipt_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 block overflow-hidden rounded-3xl border-2 border-pink-100 bg-cream focus-visible:outline-offset-4"
                  aria-label={`Open your uploaded receipt ${order.receipt_name} in a new tab`}
                >
                  <img
                    src={order.receipt_url}
                    alt={`Payment receipt for ${order.order_code}`}
                    className="mx-auto max-h-96 w-auto object-contain"
                  />
                </a>
              )}
              <p className="mt-3 text-xs text-ink-soft">Uploaded as {order.receipt_name}</p>
            </Card>
          </div>

          <aside className="space-y-6">
            <Card labelledBy="items-heading">
              <h2 id="items-heading" className="font-display text-2xl font-semibold text-ink">
                Items
              </h2>
              <ul className="mt-4 space-y-3">
                {order.items.map((item) => (
                  <li key={item.id} className="flex items-center gap-3">
                    <Link href={`/product/${item.slug}`} className="shrink-0">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="size-16 rounded-2xl border-2 border-pink-100 bg-pink-50 object-cover"
                      />
                    </Link>
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/product/${item.slug}`}
                        className="text-sm font-bold text-ink transition hover:text-pink-600"
                      >
                        {item.name}
                      </Link>
                      <p className="text-xs text-ink-soft">
                        {item.color} · Size {item.size} ·{' '}
                        {DEPARTMENT_META[item.department]?.label ?? 'Clogs'} · Qty {item.qty}
                      </p>
                    </div>
                    <p className="shrink-0 text-sm font-bold text-ink">
                      {formatNaira(item.price * item.qty)}
                    </p>
                  </li>
                ))}
              </ul>
              <dl className="mt-4 space-y-1.5 border-t-2 border-dashed border-pink-200 pt-4 text-sm">
                <div className="flex justify-between">
                  <dt className="text-ink-soft">Subtotal</dt>
                  <dd className="font-semibold text-ink">{formatNaira(order.subtotal)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-ink-soft">Delivery</dt>
                  <dd className="font-semibold text-ink">{formatNaira(order.delivery_fee)}</dd>
                </div>
                <div className="flex items-baseline justify-between border-t-2 border-pink-100 pt-2">
                  <dt className="font-display text-lg font-semibold text-ink">Total</dt>
                  <dd className="font-display text-2xl font-bold text-pink-600">
                    {formatNaira(order.total)}
                  </dd>
                </div>
              </dl>
            </Card>

            <Card labelledBy="delivery-heading">
              <h2 id="delivery-heading" className="font-display text-2xl font-semibold text-ink">
                Delivery details
              </h2>
              <dl className="mt-4 space-y-3 text-sm">
                <div className="flex gap-3">
                  <UserRound className="mt-0.5 size-4 shrink-0 text-pink-500" aria-hidden="true" />
                  <div>
                    <dt className="text-xs font-bold uppercase tracking-wider text-ink-soft">Name</dt>
                    <dd className="font-semibold text-ink">{order.customer_name}</dd>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Phone className="mt-0.5 size-4 shrink-0 text-pink-500" aria-hidden="true" />
                  <div>
                    <dt className="text-xs font-bold uppercase tracking-wider text-ink-soft">Phone</dt>
                    <dd className="font-semibold text-ink">{order.phone}</dd>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Mail className="mt-0.5 size-4 shrink-0 text-pink-500" aria-hidden="true" />
                  <div className="min-w-0">
                    <dt className="text-xs font-bold uppercase tracking-wider text-ink-soft">Email</dt>
                    <dd className="break-words font-semibold text-ink">{order.email}</dd>
                  </div>
                </div>
                <div className="flex gap-3">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-pink-500" aria-hidden="true" />
                  <div>
                    <dt className="text-xs font-bold uppercase tracking-wider text-ink-soft">Address</dt>
                    <dd className="font-semibold leading-relaxed text-ink">
                      {order.address}, {order.city}, {order.state}
                    </dd>
                  </div>
                </div>
                {order.note ? (
                  <div className="rounded-2xl bg-cream p-3 text-sm text-ink-soft">
                    <span className="font-bold text-ink">Note: </span>
                    {order.note}
                  </div>
                ) : null}
              </dl>
            </Card>

            <a
              href={whatsappLink(
                settings.whatsapp,
                `Hi Nabs_ng! I need help with order ${order.order_code}.`,
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-candy inline-flex h-12 w-full items-center justify-center gap-2 text-sm"
            >
              <MessageCircle className="size-4" aria-hidden="true" />
              Ask about this order on WhatsApp
            </a>
          </aside>
        </div>
      </div>
    </div>
  )
}

export function OrderDetail({ code }: { code: string }) {
  const { orders, session, settings } = useDB()
  const order = findOrder(orders, code)
  const [checked, setChecked] = useState(false)
  const [access, setAccess] = useState(false)

  useEffect(() => {
    refreshDB()
    const timer = window.setInterval(refreshDB, 10000)
    const onFocus = () => refreshDB()
    const onVisibility = () => {
      if (document.visibilityState === 'visible') refreshDB()
    }
    window.addEventListener('focus', onFocus)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      window.clearInterval(timer)
      window.removeEventListener('focus', onFocus)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [code])

  useEffect(() => {
    const signedInMatch =
      session?.role === 'customer' &&
      order !== undefined &&
      order.email.toLowerCase() === session.email.toLowerCase()
    setAccess(Boolean(hasOrderAccess(code)) || Boolean(signedInMatch))
    setChecked(true)
  }, [code, session, order])

  if (!checked) {
    return (
      <div className="mx-auto flex max-w-6xl items-center justify-center px-4 py-24" aria-busy="true">
        <span className="inline-flex items-center gap-2 rounded-full border-2 border-pink-100 bg-white px-5 py-3 text-sm font-semibold text-ink-soft">
          <Loader2 className="size-4 animate-spin text-pink-500" aria-hidden="true" />
          Loading your order…
        </span>
      </div>
    )
  }

  if (!order) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-16 md:px-8">
        <div className="rubber-card px-6 py-12 text-center">
          <h1 className="text-3xl font-bold text-ink">We couldn&apos;t find order {code}</h1>
          <p className="mt-3 text-ink-soft">
            Check the code from your order confirmation, or look it up with your email and order
            code. If you just placed it, give it a second and refresh.
          </p>
          <Link href="/orders" className="btn-pink mt-6 inline-flex h-12 items-center gap-2 px-6 text-sm">
            <ArrowLeft className="size-4" aria-hidden="true" />
            Find my order
          </Link>
        </div>
      </section>
    )
  }

  if (!access) {
    return <VerifyGate code={code} onVerified={() => setAccess(true)} />
  }

  return <OrderView order={order} settings={settings} />
}
