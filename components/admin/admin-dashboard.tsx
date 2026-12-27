'use client'

import { ArrowRight, BadgeCheck, CircleAlert, ClipboardList, Clock, Package, Wallet } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import Link from 'next/link'
import { useEffect, useState } from 'react'

import { formatDay, formatNaira, timeAgo } from '@/lib/format'
import { useDB } from '@/lib/store'

interface DayBucket {
  key: string
  label: string
  full: string
  count: number
  revenue: number
}

export function AdminDashboard() {
  const { orders, products } = useDB()
  const reduce = useReducedMotion()
  const [buckets, setBuckets] = useState<DayBucket[] | null>(null)

  useEffect(() => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const next: DayBucket[] = []
    for (let offset = 6; offset >= 0; offset -= 1) {
      const start = new Date(today)
      start.setDate(start.getDate() - offset)
      const end = new Date(start)
      end.setDate(end.getDate() + 1)
      const dayOrders = orders.filter((order) => {
        const time = new Date(order.created_at).getTime()
        return time >= start.getTime() && time < end.getTime()
      })
      next.push({
        key: start.toISOString(),
        label: start.toLocaleDateString('en-NG', { weekday: 'short' }),
        full: start.toLocaleDateString('en-NG', { day: 'numeric', month: 'short' }),
        count: dayOrders.length,
        revenue: dayOrders
          .filter((order) => order.status === 'paid')
          .reduce((sum, order) => sum + order.total, 0),
      })
    }
    setBuckets(next)
  }, [orders])

  const pending = orders
    .filter((order) => order.status === 'pending')
    .sort((a, b) => a.created_at.localeCompare(b.created_at))
  const paid = orders.filter((order) => order.status === 'paid')
  const rejected = orders.filter((order) => order.status === 'rejected')
  const confirmedRevenue = paid.reduce((sum, order) => sum + order.total, 0)
  const lowStock = [...products].filter((product) => product.stock <= 10).sort((a, b) => a.stock - b.stock)
  const maxCount = buckets ? Math.max(1, ...buckets.map((bucket) => bucket.count)) : 1
  const weekRevenue = buckets ? buckets.reduce((sum, bucket) => sum + bucket.revenue, 0) : 0

  const stats = [
    {
      label: 'Total orders',
      value: orders.length,
      hint: `${pending.length} waiting for review`,
      icon: ClipboardList,
    },
    {
      label: 'Awaiting confirmation',
      value: pending.length,
      hint: pending.length ? 'Oldest receipts first' : 'All caught up',
      icon: Clock,
    },
    {
      label: 'Paid orders',
      value: paid.length,
      hint: `${rejected.length} rejected receipt${rejected.length === 1 ? '' : 's'}`,
      icon: BadgeCheck,
    },
    {
      label: 'Confirmed revenue',
      value: formatNaira(confirmedRevenue),
      hint: 'Paid orders only',
      icon: Wallet,
    },
  ]

  return (
    <div className="space-y-6">
      <section
        aria-labelledby="review-heading"
        className="rounded-4xl border-[3px] border-pink-100 bg-white p-5 shadow-[inset_0_2px_0_#fff,0_10px_0_-2px_#ffe0ee] md:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="review-heading" className="font-display text-2xl font-semibold text-ink">
              Needs review
            </h2>
            <p className="mt-1 text-sm text-ink-soft">
              Oldest receipts first. Confirm the money, then mark the order paid.
            </p>
          </div>
          <Link href="/admin/orders" className="btn-candy inline-flex h-10 items-center gap-2 px-4 text-xs">
            All orders
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        {pending.length === 0 ? (
          <div className="mt-4 flex items-center gap-3 rounded-3xl border-2 border-dashed border-pink-200 bg-cream px-4 py-5">
            <span className="grid size-11 shrink-0 place-items-center rounded-full bg-white text-pink-500 shadow-[0_3px_0_#ffc9e1]">
              <BadgeCheck className="size-5" aria-hidden="true" />
            </span>
            <p className="text-sm text-ink-soft">
              <span className="font-bold text-ink">All caught up.</span> No receipts are waiting for
              review right now. Paid and rejected orders are in the Orders tab.
            </p>
          </div>
        ) : (
          <ul className="mt-4 space-y-3">
            {pending.map((order) => (
              <li
                key={order.id}
                className="flex flex-col gap-3 rounded-3xl border-2 border-pink-100 bg-cream p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="grid size-12 shrink-0 place-items-center rounded-full border-2 border-pink-100 bg-white text-pink-600">
                    <Clock className="size-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-display text-lg font-semibold text-ink">
                      {order.order_code}{' '}
                      <span className="font-bold text-pink-600">· {formatNaira(order.total)}</span>
                    </p>
                    <p className="truncate text-xs text-ink-soft">
                      {order.customer_name} · {order.items.map((item) => `${item.qty}× ${item.name}`).join(', ')}
                    </p>
                    <p className="text-xs text-ink-soft">
                      Placed {formatDay(order.created_at)} · waiting {timeAgo(order.created_at).replace(' ago', '')}
                    </p>
                  </div>
                </div>
                <Link
                  href={`/admin/orders/${order.order_code}`}
                  className="btn-pink inline-flex h-11 shrink-0 items-center justify-center gap-2 px-5 text-sm"
                >
                  Review payment
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-label="Store stats" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-3xl border-[3px] border-pink-100 bg-white p-5 shadow-[inset_0_2px_0_#fff,0_7px_0_-2px_#ffe0ee]"
          >
            <span className="grid size-11 place-items-center rounded-2xl bg-pink-100 text-pink-600">
              <stat.icon className="size-5" strokeWidth={2.4} aria-hidden="true" />
            </span>
            <p className="mt-4 text-xs font-bold uppercase tracking-wider text-ink-soft">{stat.label}</p>
            <p className="mt-1 font-display text-2xl font-bold leading-tight text-ink md:text-3xl">
              {stat.value}
            </p>
            <p className="mt-1 text-xs text-ink-soft">{stat.hint}</p>
          </div>
        ))}
      </section>

      <div className="grid gap-6 xl:grid-cols-[1.25fr_0.75fr]">
        <section
          aria-labelledby="chart-heading"
          className="rounded-4xl border-[3px] border-pink-100 bg-white p-5 shadow-[inset_0_2px_0_#fff,0_10px_0_-2px_#ffe0ee] md:p-6"
        >
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="chart-heading" className="font-display text-2xl font-semibold text-ink">
                Orders this week
              </h2>
              <p className="mt-1 text-sm text-ink-soft">
                Orders placed per day over the last 7 days. Confirmed revenue this week:{' '}
                <span className="font-bold text-ink">{formatNaira(weekRevenue)}</span>.
              </p>
            </div>
          </div>

          {buckets ? (
            <div className="mt-8">
              <div className="flex h-48 items-end gap-2 sm:gap-4">
                {buckets.map((bucket, index) => {
                  const pct = (bucket.count / maxCount) * 100
                  return (
                    <div key={bucket.key} className="flex h-full flex-1 flex-col items-center justify-end">
                      <div className="relative flex w-full flex-1 items-end justify-center">
                        <motion.div
                          initial={reduce ? { height: `${pct}%` } : { height: 0 }}
                          animate={{ height: `${pct}%` }}
                          transition={{ duration: 0.55, delay: index * 0.05, ease: [0.22, 1, 0.36, 1] }}
                          className={
                            bucket.count > 0
                              ? 'relative w-full max-w-10 rounded-t-2xl bg-pink-400'
                              : 'relative w-full max-w-10 rounded-t-2xl bg-pink-100'
                          }
                          style={{ minHeight: bucket.count > 0 ? 12 : 4 }}
                        >
                          {bucket.count > 0 ? (
                            <span className="absolute -top-6 left-1/2 -translate-x-1/2 font-display text-sm font-bold text-ink">
                              {bucket.count}
                            </span>
                          ) : null}
                        </motion.div>
                      </div>
                      <span className="mt-2 text-[11px] font-bold text-ink-soft">{bucket.label}</span>
                      <span className="sr-only">
                        {bucket.full}: {bucket.count} order{bucket.count === 1 ? '' : 's'},{' '}
                        {formatNaira(bucket.revenue)} confirmed
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>
          ) : (
            <div className="mt-8 h-48 animate-pulse rounded-2xl bg-pink-50" />
          )}
        </section>

        <section
          aria-labelledby="low-stock-heading"
          className="rounded-4xl border-[3px] border-pink-100 bg-white p-5 shadow-[inset_0_2px_0_#fff,0_10px_0_-2px_#ffe0ee] md:p-6"
        >
          <div className="flex items-center justify-between gap-3">
            <h2 id="low-stock-heading" className="font-display text-2xl font-semibold text-ink">
              Low stock
            </h2>
            <span className="grid size-10 place-items-center rounded-2xl bg-pink-100 text-pink-600">
              <Package className="size-5" aria-hidden="true" />
            </span>
          </div>

          {lowStock.length === 0 ? (
            <p className="mt-3 rounded-2xl bg-cream px-4 py-4 text-sm text-ink-soft">
              Every product has more than 10 units in stock. Nothing to restock yet.
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {lowStock.map((product) => (
                <li key={product.id} className="flex items-center gap-3">
                  <img
                    src={product.images[0]}
                    alt=""
                    className="size-12 shrink-0 rounded-2xl border-2 border-pink-100 bg-pink-50 object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-ink">{product.name}</p>
                    <p className="text-xs text-ink-soft">{product.category}</p>
                  </div>
                  <span
                    className={
                      product.stock === 0
                        ? 'inline-flex items-center gap-1 rounded-full border-2 border-[#f3b0a8] bg-bad-bg px-2.5 py-1 text-xs font-bold text-bad'
                        : 'inline-flex items-center gap-1 rounded-full border-2 border-[#f2d187] bg-warn-bg px-2.5 py-1 text-xs font-bold text-warn'
                    }
                  >
                    {product.stock === 0 ? (
                      <CircleAlert className="size-3" aria-hidden="true" />
                    ) : null}
                    {product.stock === 0 ? 'Out' : `${product.stock} left`}
                  </span>
                </li>
              ))}
            </ul>
          )}

          <Link
            href="/admin/products"
            className="btn-candy mt-5 inline-flex h-10 w-full items-center justify-center gap-2 text-xs"
          >
            Manage products
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </section>
      </div>
    </div>
  )
}
