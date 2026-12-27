'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import {
  ArrowLeft,
  Check,
  Download,
  ExternalLink,
  FileText,
  Mail,
  MapPin,
  Maximize2,
  Phone,
  Receipt,
  RotateCcw,
  ShoppingBag,
  StickyNote,
  UserRound,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'

import { CopyButton } from '@/components/copy-button'
import { Modal } from '@/components/modal'
import { StatusBadge } from '@/components/status-badge'
import { DEPARTMENT_META } from '@/lib/constants'
import { formatDate, formatNaira, timeAgo } from '@/lib/format'
import { isPdfReceipt } from '@/lib/receipt'
import { rejectSchema, type RejectFormValues } from '@/lib/schemas'
import { approveOrder, findOrder, rejectOrder, useDB } from '@/lib/store'
import type { AuditAction, Order } from '@/lib/types'
import { cn } from '@/lib/utils'

const AUDIT_LABELS: Record<AuditAction, string> = {
  placed: 'Order placed',
  receipt_uploaded: 'Receipt uploaded',
  receipt_reuploaded: 'New receipt uploaded',
  approved: 'Payment confirmed',
  rejected: 'Receipt rejected',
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

function DetailRow({
  icon: Icon,
  label,
  children,
}: {
  icon: typeof Phone
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="flex gap-3">
      <Icon className="mt-0.5 size-4 shrink-0 text-pink-500" aria-hidden="true" />
      <div className="min-w-0">
        <dt className="text-[11px] font-bold uppercase tracking-wider text-ink-soft">{label}</dt>
        <dd className="break-words text-sm font-semibold text-ink">{children}</dd>
      </div>
    </div>
  )
}

export function AdminOrderReview({ code }: { code: string }) {
  const { orders, session } = useDB()
  const adminName = session?.name ?? 'Nabs Admin'
  const order = findOrder(orders, code)

  const [approveOpen, setApproveOpen] = useState(false)
  const [rejectOpen, setRejectOpen] = useState(false)
  const [zoomOpen, setZoomOpen] = useState(false)
  const [zoom, setZoom] = useState(1)
  const [rotation, setRotation] = useState(0)
  const [checked, setChecked] = useState(false)

  const rejectForm = useForm<RejectFormValues>({
    resolver: zodResolver(rejectSchema),
    defaultValues: { reason: '' },
  })

  if (!order) {
    return (
      <div className="rounded-4xl border-[3px] border-pink-100 bg-white p-8 text-center">
        <h2 className="font-display text-2xl font-semibold text-ink">Order {code} was not found</h2>
        <p className="mt-2 text-sm text-ink-soft">
          It may have been removed with a demo reset. Head back to the orders list and pick another
          receipt.
        </p>
        <Link href="/admin/orders" className="btn-pink mt-5 inline-flex h-11 items-center gap-2 px-5 text-sm">
          <ArrowLeft className="size-4" aria-hidden="true" />
          All orders
        </Link>
      </div>
    )
  }

  const isPdf = isPdfReceipt({ url: order.receipt_url, name: order.receipt_name })

  const openZoom = () => {
    setZoom(1)
    setRotation(0)
    setZoomOpen(true)
  }

  const confirmApprove = () => {
    const result = approveOrder(order.order_code, adminName)
    if (!result.ok) {
      toast.error('Could not confirm payment', { description: result.error })
      return
    }
    toast.success(`Order ${order.order_code} marked as paid`, {
      description: `Stock updated. ${order.customer_name} now sees Paid on their order page.`,
      duration: 5000,
    })
    setApproveOpen(false)
    setChecked(false)
  }

  const submitReject = rejectForm.handleSubmit((values) => {
    const result = rejectOrder(order.order_code, values.reason, adminName)
    if (!result.ok) {
      toast.error('Could not reject the receipt', { description: result.error })
      return
    }
    toast.success(`Order ${order.order_code} rejected`, {
      description: 'The customer can now read the reason and upload a new receipt.',
    })
    setRejectOpen(false)
    rejectForm.reset({ reason: '' })
  })

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/admin/orders"
          className="inline-flex items-center gap-2 text-sm font-semibold text-ink-soft transition hover:text-pink-600"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          All orders
        </Link>
        <CopyButton value={order.order_code} label="Order code" />
      </div>

      <div>
        <p className="font-display text-sm font-semibold uppercase tracking-[0.2em] text-pink-500">
          Review payment
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <h2 className="text-4xl font-bold text-ink">{order.order_code}</h2>
          <StatusBadge status={order.status} celebrate className="translate-y-1" />
        </div>
        <p className="mt-2 text-sm text-ink-soft">
          {order.status === 'pending'
            ? `Placed ${formatDate(order.created_at)} · waiting ${timeAgo(order.created_at).replace(' ago', '')}`
            : order.status === 'paid'
              ? `Paid · confirmed by ${order.confirmed_by ?? 'admin'}${order.confirmed_at ? ` on ${formatDate(order.confirmed_at)}` : ''}`
              : `Rejected${order.confirmed_by ? ` by ${order.confirmed_by}` : ''} · placed ${formatDate(order.created_at)}`}
        </p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-6">
          <Card labelledBy="receipt-heading">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 id="receipt-heading" className="font-display text-2xl font-semibold text-ink">
                  Payment receipt
                </h3>
                <p className="mt-0.5 text-sm text-ink-soft">
                  Uploaded by {order.customer_name} as {order.receipt_name}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {!isPdf ? (
                  <button
                    type="button"
                    onClick={openZoom}
                    className="btn-candy inline-flex h-10 items-center gap-2 px-4 text-xs"
                  >
                    <Maximize2 className="size-4" aria-hidden="true" />
                    Zoom
                  </button>
                ) : null}
                <a
                  href={order.receipt_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-candy inline-flex h-10 items-center gap-2 px-4 text-xs"
                >
                  <ExternalLink className="size-4" aria-hidden="true" />
                  Open
                </a>
                <a
                  href={order.receipt_url}
                  download={order.receipt_name}
                  className="btn-candy inline-flex h-10 items-center gap-2 px-4 text-xs"
                >
                  <Download className="size-4" aria-hidden="true" />
                  Download
                </a>
              </div>
            </div>

            {isPdf ? (
              <>
                <div className="mt-4 overflow-hidden rounded-3xl border-2 border-pink-100 bg-cream">
                  <iframe
                    src={order.receipt_url}
                    title={`Payment receipt PDF for ${order.order_code}`}
                    className="h-[420px] w-full bg-white"
                  />
                </div>
                <p className="mt-2 text-xs text-ink-soft">
                  If the PDF preview does not load here, use Open to view it in a new tab.
                </p>
              </>
            ) : (
              <button
                type="button"
                onClick={openZoom}
                className="mt-4 block w-full overflow-hidden rounded-3xl border-2 border-pink-100 bg-cream focus-visible:outline-offset-4"
                aria-label="Zoom in on the payment receipt"
              >
                <img
                  src={order.receipt_url}
                  alt={`Payment receipt uploaded for order ${order.order_code}`}
                  className="mx-auto max-h-[480px] w-auto object-contain"
                />
              </button>
            )}
          </Card>

          <Card labelledBy="items-heading">
            <h3 id="items-heading" className="font-display text-2xl font-semibold text-ink">
              Items in this order
            </h3>
            <ul className="mt-4 space-y-3">
              {order.items.map((item) => (
                <li key={item.id} className="flex items-center gap-3">
                  <img
                    src={item.image}
                    alt=""
                    className="size-14 shrink-0 rounded-2xl border-2 border-pink-100 bg-pink-50 object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-ink">{item.name}</p>
                    <p className="text-xs text-ink-soft">
                      {item.color} · Size {item.size} ·{' '}
                      {DEPARTMENT_META[item.department]?.label ?? 'Clogs'} · {item.qty} ×{' '}
                      {formatNaira(item.price)}
                    </p>
                  </div>
                  <p className="shrink-0 text-sm font-bold text-ink">
                    {formatNaira(item.price * item.qty)}
                  </p>
                </li>
              ))}
            </ul>
            <dl className="mt-4 grid gap-1.5 border-t-2 border-dashed border-pink-200 pt-4 text-sm sm:grid-cols-2 sm:gap-x-8">
              <div className="flex justify-between">
                <dt className="text-ink-soft">Subtotal</dt>
                <dd className="font-semibold text-ink">{formatNaira(order.subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-soft">Delivery</dt>
                <dd className="font-semibold text-ink">{formatNaira(order.delivery_fee)}</dd>
              </div>
              <div className="flex items-baseline justify-between border-t-2 border-pink-100 pt-2 sm:col-span-2">
                <dt className="font-display text-lg font-semibold text-ink">Order total</dt>
                <dd className="font-display text-2xl font-bold text-pink-600">
                  {formatNaira(order.total)}
                </dd>
              </div>
            </dl>
          </Card>

          <Card labelledBy="customer-heading">
            <h3 id="customer-heading" className="font-display text-2xl font-semibold text-ink">
              Customer & delivery
            </h3>
            <dl className="mt-4 grid gap-4 sm:grid-cols-2">
              <DetailRow icon={UserRound} label="Name">
                {order.customer_name}
              </DetailRow>
              <DetailRow icon={Phone} label="Phone">
                {order.phone}
              </DetailRow>
              <DetailRow icon={Mail} label="Email">
                {order.email}
              </DetailRow>
              <DetailRow icon={MapPin} label="Address">
                {order.address}, {order.city}, {order.state}
              </DetailRow>
            </dl>
            {order.note ? (
              <div className="mt-4 flex gap-3 rounded-2xl border-2 border-pink-100 bg-cream p-4">
                <StickyNote className="mt-0.5 size-4 shrink-0 text-pink-500" aria-hidden="true" />
                <p className="text-sm leading-relaxed text-ink">
                  <span className="font-bold">Customer note: </span>
                  {order.note}
                </p>
              </div>
            ) : null}
          </Card>

          <Card labelledBy="audit-heading">
            <h3 id="audit-heading" className="font-display text-2xl font-semibold text-ink">
              Order history
            </h3>
            <ol className="mt-4 space-y-3">
              {order.audit.map((entry) => (
                <li key={entry.id} className="flex items-start gap-3">
                  <span
                    className={cn(
                      'mt-0.5 grid size-8 shrink-0 place-items-center rounded-full border-2',
                      entry.action === 'approved'
                        ? 'border-pink-500 bg-pink-500 text-white'
                        : entry.action === 'rejected'
                          ? 'border-ink bg-ink text-white'
                          : 'border-pink-200 bg-white text-pink-600',
                    )}
                  >
                    {entry.action === 'approved' ? (
                      <Check className="size-3.5" strokeWidth={3.5} aria-hidden="true" />
                    ) : entry.action === 'rejected' ? (
                      <X className="size-3.5" strokeWidth={3.5} aria-hidden="true" />
                    ) : entry.action === 'placed' ? (
                      <ShoppingBag className="size-3.5" strokeWidth={2.6} aria-hidden="true" />
                    ) : (
                      <Receipt className="size-3.5" strokeWidth={2.6} aria-hidden="true" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-ink">{AUDIT_LABELS[entry.action]}</p>
                    <p className="text-xs text-ink-soft">
                      {formatDate(entry.at)} · {entry.actor}
                    </p>
                    {entry.note ? (
                      <p className="mt-0.5 text-sm leading-relaxed text-ink-soft">{entry.note}</p>
                    ) : null}
                  </div>
                </li>
              ))}
            </ol>
          </Card>
        </div>

        <aside className="space-y-6 xl:sticky xl:top-24 xl:self-start">
          <Card labelledBy="decision-heading" className="border-pink-200">
            <h3 id="decision-heading" className="font-display text-2xl font-semibold text-ink">
              Confirm the money
            </h3>
            <p className="mt-1 text-sm text-ink-soft">
              Compare the receipt and your bank alert, then mark this order paid or reject it with a
              clear reason.
            </p>

            <div className="mt-4 rounded-3xl border-2 border-pink-200 bg-pink-50 p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-ink-soft">Expected amount</p>
              <p className="font-display text-4xl font-bold text-pink-600">{formatNaira(order.total)}</p>
              <p className="mt-1 text-sm text-ink-soft">
                From {order.customer_name} · narration {order.order_code}
              </p>
            </div>

            {order.status === 'pending' ? (
              <div className="mt-5 space-y-3">
                <button
                  type="button"
                  onClick={() => {
                    setChecked(false)
                    setApproveOpen(true)
                  }}
                  className="btn-pink inline-flex h-13 w-full items-center justify-center gap-2 text-base"
                >
                  <Check className="size-5" strokeWidth={3} aria-hidden="true" />
                  Confirm payment received
                </button>
                <button
                  type="button"
                  onClick={() => setRejectOpen(true)}
                  className="btn-candy inline-flex h-13 w-full items-center justify-center gap-2 text-base"
                >
                  <X className="size-5" strokeWidth={3} aria-hidden="true" />
                  Reject receipt
                </button>
                <p className="text-xs leading-relaxed text-ink-soft">
                  Confirming marks the order Paid, reduces stock by the ordered quantities and
                  updates the customer&apos;s order page instantly. Rejecting sends it back to the
                  customer to upload a new receipt.
                </p>
              </div>
            ) : order.status === 'paid' ? (
              <div className="mt-5 rounded-2xl border-2 border-pink-100 bg-cream p-4 text-sm">
                <p className="font-bold text-ink">Marked as paid</p>
                <p className="mt-0.5 text-ink-soft">
                  {order.confirmed_by ?? 'Admin'}
                  {order.confirmed_at ? ` · ${formatDate(order.confirmed_at)}` : ''}
                </p>
              </div>
            ) : (
              <div className="mt-5 rounded-2xl border-2 border-pink-100 bg-cream p-4 text-sm">
                <p className="font-bold text-ink">Receipt rejected</p>
                <p className="mt-1 text-ink-soft">
                  {order.rejection_reason ?? 'No reason recorded.'}
                </p>
                <p className="mt-2 text-ink-soft">
                  The customer can upload a new receipt from their order page. It will return to
                  Pending for another review.
                </p>
              </div>
            )}
          </Card>

          <Card>
            <h3 className="font-display text-xl font-semibold text-ink">At a glance</h3>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-ink-soft">Order total</dt>
                <dd className="font-bold text-ink">{formatNaira(order.total)}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-ink-soft">Items</dt>
                <dd className="font-bold text-ink">
                  {order.items.reduce((sum, item) => sum + item.qty, 0)}{' '}
                  {order.items.reduce((sum, item) => sum + item.qty, 0) === 1 ? 'item' : 'items'}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-ink-soft">Placed</dt>
                <dd className="font-bold text-ink">{formatDate(order.created_at)}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-ink-soft">Fulfilment</dt>
                <dd className="font-bold text-ink">
                  {order.city}, {order.state}
                </dd>
              </div>
            </dl>
            {isPdf ? (
              <p className="mt-3 flex items-center gap-1.5 text-xs text-ink-soft">
                <FileText className="size-3.5" aria-hidden="true" />
                PDF receipt — open it to verify the amount.
              </p>
            ) : null}
          </Card>
        </aside>
      </div>

      <Modal
        open={approveOpen}
        onOpenChange={(open) => {
          setApproveOpen(open)
          if (!open) setChecked(false)
        }}
        title="Confirm this payment?"
        description={`Order ${order.order_code} · ${formatNaira(order.total)}`}
      >
        <div className="space-y-4">
          <div className="rounded-2xl border-2 border-pink-100 bg-cream p-4 text-sm">
            <p className="font-bold text-ink">{order.customer_name}</p>
            <p className="text-ink-soft">
              {order.phone} · {order.email}
            </p>
            <p className="mt-3 text-ink-soft">
              Expected amount:{' '}
              <span className="font-display text-xl font-bold text-pink-600">
                {formatNaira(order.total)}
              </span>
            </p>
          </div>

          <label className="flex cursor-pointer items-start gap-3 rounded-2xl border-2 border-pink-100 bg-white p-4 text-sm">
            <input
              type="checkbox"
              checked={checked}
              onChange={(event) => setChecked(event.target.checked)}
              className="mt-0.5 size-5 shrink-0 accent-pink-500"
            />
            <span className="text-ink">
              I checked our bank account and the full {formatNaira(order.total)} from{' '}
              {order.customer_name} has cleared.
            </span>
          </label>

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => setApproveOpen(false)}
              className="btn-candy h-12 px-5 text-sm"
            >
              Not yet
            </button>
            <button
              type="button"
              onClick={confirmApprove}
              disabled={!checked}
              className="btn-pink inline-flex h-12 items-center justify-center gap-2 px-6 text-sm"
            >
              <Check className="size-4" strokeWidth={3} aria-hidden="true" />
              Yes, mark as paid
            </button>
          </div>
        </div>
      </Modal>

      <Modal
        open={rejectOpen}
        onOpenChange={(open) => {
          setRejectOpen(open)
          if (!open) rejectForm.reset({ reason: '' })
        }}
        title="Reject this receipt"
        description="Tell the customer exactly what to fix so they can upload the right receipt."
      >
        <form noValidate onSubmit={submitReject}>
          <label htmlFor="reject-reason" className="mb-1.5 block text-sm font-bold text-ink">
            Reason for rejection
          </label>
          <textarea
            id="reject-reason"
            rows={4}
            placeholder={`e.g. The receipt shows a different amount. Please upload the transfer of ${formatNaira(order.total)} with ${order.order_code} as narration.`}
            className="field-input w-full px-4 py-3 text-sm"
            aria-invalid={Boolean(rejectForm.formState.errors.reason)}
            aria-describedby={
              rejectForm.formState.errors.reason ? 'reject-reason-error' : 'reject-reason-hint'
            }
            {...rejectForm.register('reason')}
          />
          {rejectForm.formState.errors.reason ? (
            <p id="reject-reason-error" role="alert" className="mt-1.5 text-xs font-semibold text-destructive">
              {rejectForm.formState.errors.reason.message}
            </p>
          ) : (
            <p id="reject-reason-hint" className="mt-1.5 text-xs text-ink-soft">
              At least 8 characters. The customer sees this message on their order page.
            </p>
          )}

          <div className="mt-4 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => setRejectOpen(false)}
              className="btn-candy h-12 px-5 text-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-ink px-6 text-sm font-bold text-white shadow-[0_5px_0_rgba(42,18,32,0.35)] transition hover:bg-ink/90 active:translate-y-1 active:shadow-none"
            >
              <X className="size-4" strokeWidth={3} aria-hidden="true" />
              Reject receipt
            </button>
          </div>
        </form>
      </Modal>

      {!isPdf ? (
        <Modal
          open={zoomOpen}
          onOpenChange={setZoomOpen}
          title="Payment receipt"
          description={`${order.order_code} · ${order.receipt_name}`}
          size="xl"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setZoom((value) => Math.max(1, Number((value - 0.25).toFixed(2))))}
                aria-label="Zoom out"
                disabled={zoom <= 1}
                className="grid size-10 place-items-center rounded-full border-2 border-pink-200 bg-white text-ink transition hover:bg-pink-50 disabled:opacity-40"
              >
                <ZoomOut className="size-4" aria-hidden="true" />
              </button>
              <span className="w-14 text-center text-sm font-bold text-ink" aria-live="polite">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setZoom((value) => Math.min(3, Number((value + 0.25).toFixed(2))))}
                aria-label="Zoom in"
                disabled={zoom >= 3}
                className="grid size-10 place-items-center rounded-full border-2 border-pink-200 bg-white text-ink transition hover:bg-pink-50 disabled:opacity-40"
              >
                <ZoomIn className="size-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setRotation((value) => (value + 90) % 360)}
                className="btn-candy inline-flex h-10 items-center gap-1.5 px-4 text-xs"
              >
                <RotateCcw className="size-4" aria-hidden="true" />
                Rotate
              </button>
              <button
                type="button"
                onClick={() => {
                  setZoom(1)
                  setRotation(0)
                }}
                className="btn-candy inline-flex h-10 items-center px-4 text-xs"
              >
                Reset
              </button>
            </div>
            <a
              href={order.receipt_url}
              download={order.receipt_name}
              className="btn-candy inline-flex h-10 items-center gap-1.5 px-4 text-xs"
            >
              <Download className="size-4" aria-hidden="true" />
              Download
            </a>
          </div>

          <div className="mt-4 max-h-[66vh] overflow-auto rounded-3xl border-2 border-pink-100 bg-cream p-3">
            <img
              src={order.receipt_url}
              alt={`Zoomed payment receipt for order ${order.order_code}`}
              className="mx-auto block h-auto max-w-none rounded-2xl transition-[width,transform] duration-200"
              style={{ width: `${zoom * 100}%`, transform: `rotate(${rotation}deg)` }}
            />
          </div>
        </Modal>
      ) : null}
    </div>
  )
}
