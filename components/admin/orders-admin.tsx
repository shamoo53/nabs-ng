'use client'

import { ArrowUpRight, ClipboardList, Download, Search, X } from 'lucide-react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'

import { StatusBadge } from '@/components/status-badge'
import { csvStamp, downloadCsv } from '@/lib/csv'
import { DEPARTMENTS, DEPARTMENT_META } from '@/lib/constants'
import { formatDate, formatNaira } from '@/lib/format'
import { useDB } from '@/lib/store'
import type { Department, OrderStatus } from '@/lib/types'
import { cn } from '@/lib/utils'

type StatusFilter = 'all' | OrderStatus
type DateFilter = 'all' | 'today' | '7d' | '30d'
type DepartmentFilter = 'all' | Department

const STATUS_TABS: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'paid', label: 'Paid' },
  { value: 'rejected', label: 'Rejected' },
]

const DATE_OPTIONS: { value: DateFilter; label: string }[] = [
  { value: 'all', label: 'All time' },
  { value: 'today', label: 'Today' },
  { value: '7d', label: 'Last 7 days' },
  { value: '30d', label: 'Last 30 days' },
]

function isStatusFilter(value: string | null): value is StatusFilter {
  return value === 'all' || value === 'pending' || value === 'paid' || value === 'rejected'
}

function departmentLabel(department: Department | undefined) {
  return department ? DEPARTMENT_META[department]?.label ?? 'Clogs' : 'Clogs'
}

export function OrdersAdmin() {
  const { orders } = useDB()
  const router = useRouter()
  const searchParams = useSearchParams()
  const statusParam = searchParams.get('status')

  const [status, setStatus] = useState<StatusFilter>(isStatusFilter(statusParam) ? statusParam : 'all')
  const [dateFilter, setDateFilter] = useState<DateFilter>('all')
  const [department, setDepartment] = useState<DepartmentFilter>('all')
  const [query, setQuery] = useState('')

  useEffect(() => {
    setStatus(isStatusFilter(statusParam) ? statusParam : 'all')
  }, [statusParam])

  const chooseStatus = (next: StatusFilter) => {
    setStatus(next)
    router.replace(next === 'all' ? '/admin/orders' : `/admin/orders?status=${next}`, { scroll: false })
  }

  const counts = useMemo(
    () => ({
      all: orders.length,
      pending: orders.filter((order) => order.status === 'pending').length,
      paid: orders.filter((order) => order.status === 'paid').length,
      rejected: orders.filter((order) => order.status === 'rejected').length,
    }),
    [orders],
  )

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const now = Date.now()
    const dayStart = new Date()
    dayStart.setHours(0, 0, 0, 0)

    return orders
      .filter((order) => {
        if (status !== 'all' && order.status !== status) return false
        if (department !== 'all' && !order.items.some((item) => item.department === department)) {
          return false
        }
        if (dateFilter !== 'all') {
          const created = new Date(order.created_at).getTime()
          if (dateFilter === 'today' && created < dayStart.getTime()) return false
          if (dateFilter === '7d' && now - created > 7 * 86400000) return false
          if (dateFilter === '30d' && now - created > 30 * 86400000) return false
        }
        if (q) {
          const haystack = [
            order.order_code,
            order.customer_name,
            order.email,
            order.phone,
            order.city,
            order.state,
            ...order.items.flatMap((item) => [
              item.name,
              item.color,
              item.size,
              item.subcategory ?? '',
              departmentLabel(item.department),
            ]),
          ]
            .join(' ')
            .toLowerCase()
          if (!haystack.includes(q)) return false
        }
        return true
      })
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
  }, [orders, status, department, dateFilter, query])

  const hasFilters =
    status !== 'all' || dateFilter !== 'all' || department !== 'all' || query.trim().length > 0

  const clearFilters = () => {
    setStatus('all')
    setDateFilter('all')
    setDepartment('all')
    setQuery('')
    router.replace('/admin/orders', { scroll: false })
  }

  const exportCsv = () => {
    const rows: (string | number | null)[][] = [
      [
        'order_code',
        'created_at',
        'status',
        'customer_name',
        'phone',
        'email',
        'address',
        'city',
        'state',
        'note',
        'departments',
        'item_count',
        'items',
        'subtotal_ngn',
        'delivery_fee_ngn',
        'total_ngn',
        'receipt_name',
      ],
      ...filtered.map((order) => {
        const departments = Array.from(
          new Set(order.items.map((item) => departmentLabel(item.department))),
        )
        return [
          order.order_code,
          order.created_at,
          order.status,
          order.customer_name,
          order.phone,
          order.email,
          order.address,
          order.city,
          order.state,
          order.note,
          departments.join(' / '),
          order.items.reduce((sum, item) => sum + item.qty, 0),
          order.items
            .map(
              (item) =>
                `${item.qty} x ${item.name} [${departmentLabel(item.department)} · ${item.color} · size ${item.size}] @ ${item.price}`,
            )
            .join(' | '),
          order.subtotal,
          order.delivery_fee,
          order.total,
          order.receipt_name,
        ]
      }),
    ]
    downloadCsv(`nabs-orders-${csvStamp()}.csv`, rows)
    toast.success(`Exported ${filtered.length} orders to CSV`)
  }

  return (
    <div className="rounded-4xl border-[3px] border-pink-100 bg-white p-5 shadow-[inset_0_2px_0_#fff,0_10px_0_-2px_#ffe0ee] md:p-6">
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex flex-col gap-1">
            <h2 className="font-display text-2xl font-semibold text-ink">All orders</h2>
            <p className="text-sm text-ink-soft">
              Search by code, customer, phone, item or department. Pending orders open straight into
              the review screen.
            </p>
          </div>
          <button
            type="button"
            onClick={exportCsv}
            disabled={filtered.length === 0}
            className="btn-candy inline-flex h-11 shrink-0 items-center gap-2 px-4 text-sm"
          >
            <Download className="size-4" aria-hidden="true" />
            Export orders CSV
          </button>
        </div>

        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div
            className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 py-1"
            role="group"
            aria-label="Filter by status"
          >
            {STATUS_TABS.map((tab) => {
              const active = status === tab.value
              return (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => chooseStatus(tab.value)}
                  aria-pressed={active}
                  className={cn(
                    'inline-flex h-10 shrink-0 items-center gap-2 rounded-full border-2 px-4 text-sm font-bold transition',
                    active
                      ? 'border-pink-500 bg-pink-500 text-white shadow-[0_4px_0_#b81e61]'
                      : 'border-pink-200 bg-white text-ink-soft hover:bg-pink-50 hover:text-ink',
                  )}
                >
                  {tab.label}
                  <span
                    className={cn(
                      'grid h-5 min-w-5 place-items-center rounded-full px-1 text-[11px] font-bold',
                      active ? 'bg-white/25 text-white' : 'bg-pink-50 text-pink-700',
                    )}
                  >
                    {counts[tab.value]}
                  </span>
                </button>
              )
            })}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <div className="relative">
              <label htmlFor="orders-search" className="sr-only">
                Search orders
              </label>
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-soft"
                aria-hidden="true"
              />
              <input
                id="orders-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Code, name, phone, item…"
                className="field-input h-11 w-full pl-10 pr-4 text-sm sm:w-60"
              />
            </div>
            <div>
              <label htmlFor="orders-department" className="sr-only">
                Filter by department
              </label>
              <select
                id="orders-department"
                value={department}
                onChange={(event) => setDepartment(event.target.value as DepartmentFilter)}
                className="field-input h-11 w-full px-3 text-sm font-semibold text-ink sm:w-44"
              >
                <option value="all">All departments</option>
                {DEPARTMENTS.map((entry) => (
                  <option key={entry} value={entry}>
                    {DEPARTMENT_META[entry].label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="orders-date" className="sr-only">
                Filter by date
              </label>
              <select
                id="orders-date"
                value={dateFilter}
                onChange={(event) => setDateFilter(event.target.value as DateFilter)}
                className="field-input h-11 w-full px-3 text-sm font-semibold text-ink sm:w-40"
              >
                {DATE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-dashed border-pink-200 pt-3">
          <p className="text-sm font-semibold text-ink" aria-live="polite">
            {filtered.length} {filtered.length === 1 ? 'order' : 'orders'}
            {department !== 'all' ? (
              <span className="text-ink-soft"> · includes {DEPARTMENT_META[department].label}</span>
            ) : null}
          </p>
          {hasFilters ? (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold text-pink-600 transition hover:bg-pink-50"
            >
              <X className="size-4" aria-hidden="true" />
              Clear filters
            </button>
          ) : null}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-6 flex flex-col items-center gap-3 rounded-3xl border-2 border-dashed border-pink-200 bg-cream px-6 py-12 text-center">
          <span className="grid size-14 place-items-center rounded-full bg-white text-pink-400 shadow-[0_3px_0_#ffc9e1]">
            <ClipboardList className="size-6" aria-hidden="true" />
          </span>
          <h3 className="font-display text-xl font-semibold text-ink">No orders match</h3>
          <p className="max-w-sm text-sm text-ink-soft">
            {orders.length === 0
              ? 'Orders will appear here as soon as a customer completes checkout.'
              : 'Try a different status, department, date range or a shorter search.'}
          </p>
          {hasFilters ? (
            <button type="button" onClick={clearFilters} className="btn-pink h-10 px-5 text-sm">
              Show all orders
            </button>
          ) : null}
        </div>
      ) : (
        <>
          <div className="mt-6 hidden overflow-hidden rounded-3xl border-2 border-pink-100 md:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] text-left text-sm">
                <caption className="sr-only">Orders, newest first</caption>
                <thead className="bg-cream text-[11px] uppercase tracking-wider text-ink-soft">
                  <tr>
                    <th scope="col" className="px-3 py-3 font-bold">Order</th>
                    <th scope="col" className="px-3 py-3 font-bold">Customer</th>
                    <th scope="col" className="px-3 py-3 font-bold">Items · size · colour · department</th>
                    <th scope="col" className="px-3 py-3 font-bold">Total</th>
                    <th scope="col" className="px-3 py-3 font-bold">Status</th>
                    <th scope="col" className="px-3 py-3 text-right font-bold">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((order) => (
                    <tr key={order.id} className="border-t-2 border-pink-100 align-top transition hover:bg-pink-50/60">
                      <td className="whitespace-nowrap px-3 py-3.5 align-top">
                        <Link
                          href={`/admin/orders/${order.order_code}`}
                          className="font-display text-base font-semibold text-ink transition hover:text-pink-600"
                        >
                          {order.order_code}
                        </Link>
                        <p className="text-xs text-ink-soft">
                          {formatDate(order.created_at).replace(', ', ' · ')}
                        </p>
                      </td>
                      <td className="px-3 py-3.5 align-top">
                        <p className="font-semibold text-ink">{order.customer_name}</p>
                        <p className="text-xs text-ink-soft">{order.phone}</p>
                      </td>
                      <td className="px-3 py-3.5 align-top">
                        <ul className="max-w-[280px] space-y-1">
                          {order.items.map((item) => (
                            <li key={item.id} className="text-xs leading-snug text-ink-soft">
                              <span className="font-bold text-ink">
                                {item.qty}× {item.name}
                              </span>
                              <br />
                              {item.color} · Size {item.size} ·{' '}
                              <span className="font-semibold text-pink-700">
                                {departmentLabel(item.department)}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </td>
                      <td className="whitespace-nowrap px-3 py-3.5 align-top font-bold text-ink">
                        {formatNaira(order.total)}
                      </td>
                      <td className="px-3 py-3.5 align-top">
                        <StatusBadge status={order.status} />
                      </td>
                      <td className="px-3 py-3.5 text-right align-top">
                        <Link
                          href={`/admin/orders/${order.order_code}`}
                          className={cn(
                            'inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-xs font-bold transition',
                            order.status === 'pending'
                              ? 'bg-pink-500 text-white shadow-[0_3px_0_#b81e61] hover:bg-pink-600'
                              : 'border-2 border-pink-200 bg-white text-ink hover:bg-pink-50',
                          )}
                        >
                          {order.status === 'pending' ? 'Review' : 'View'}
                          <ArrowUpRight className="size-3.5" aria-hidden="true" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <ul className="mt-6 space-y-3 md:hidden">
            {filtered.map((order) => (
              <li key={order.id} className="rounded-3xl border-2 border-pink-100 bg-cream p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-display text-lg font-semibold text-ink">{order.order_code}</p>
                    <p className="text-xs text-ink-soft">{formatDate(order.created_at)}</p>
                  </div>
                  <StatusBadge status={order.status} />
                </div>
                <p className="mt-2 text-sm font-semibold text-ink">{order.customer_name}</p>
                <p className="text-xs text-ink-soft">
                  {order.phone} · {order.city}, {order.state}
                </p>
                <ul className="mt-2 space-y-1 rounded-2xl border-2 border-pink-100 bg-white p-2.5">
                  {order.items.map((item) => (
                    <li key={item.id} className="text-xs leading-snug text-ink-soft">
                      <span className="font-bold text-ink">
                        {item.qty}× {item.name}
                      </span>
                      <br />
                      {item.color} · Size {item.size} ·{' '}
                      <span className="font-semibold text-pink-700">
                        {departmentLabel(item.department)}
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="mt-3 flex items-center justify-between gap-3 border-t-2 border-dashed border-pink-200 pt-3">
                  <p className="font-display text-lg font-bold text-ink">{formatNaira(order.total)}</p>
                  <Link
                    href={`/admin/orders/${order.order_code}`}
                    className="btn-pink inline-flex h-10 items-center gap-1.5 px-4 text-xs"
                  >
                    {order.status === 'pending' ? 'Review' : 'View'}
                    <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}
