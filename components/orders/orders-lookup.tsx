'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowRight, LogOut, PackageSearch, Search, ShieldCheck, UserRound } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'

import { StatusBadge } from '@/components/status-badge'
import { formatDate, formatNaira } from '@/lib/format'
import { grantOrderAccess } from '@/lib/order-access'
import {
  loginSchema,
  lookupSchema,
  signUpSchema,
  type LoginFormValues,
  type LookupFormValues,
  type SignUpFormValues,
} from '@/lib/schemas'
import {
  customerLogin,
  customerSignUp,
  logout,
  lookupOrders,
  ordersForCustomer,
  useDB,
} from '@/lib/store'
import type { Order } from '@/lib/types'

function LookupForm({ onFound }: { onFound: (order: Order) => void }) {
  const [notFound, setNotFound] = useState(false)
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LookupFormValues>({
    resolver: zodResolver(lookupSchema),
    defaultValues: { identifier: '', orderCode: '' },
    mode: 'onTouched',
  })

  const onSubmit = (values: LookupFormValues) => {
    const matches = lookupOrders(values.identifier, values.orderCode)
    if (!matches.length) {
      setNotFound(true)
      return
    }
    setNotFound(false)
    grantOrderAccess(matches[0].order_code)
    toast.success(`Found order ${matches[0].order_code}`)
    onFound(matches[0])
  }

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="mt-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="lookup-identifier" className="mb-1.5 block text-sm font-bold text-ink">
            Email or phone used at checkout
          </label>
          <input
            id="lookup-identifier"
            type="text"
            placeholder="you@example.com or 0803 123 4567"
            className="field-input h-12 w-full px-4 text-sm"
            aria-invalid={Boolean(errors.identifier)}
            aria-describedby={errors.identifier ? 'lookup-identifier-error' : undefined}
            {...register('identifier')}
          />
          {errors.identifier ? (
            <p id="lookup-identifier-error" role="alert" className="mt-1.5 text-xs font-semibold text-destructive">
              {errors.identifier.message}
            </p>
          ) : null}
        </div>

        <div>
          <label htmlFor="lookup-code" className="mb-1.5 block text-sm font-bold text-ink">
            Order code
          </label>
          <input
            id="lookup-code"
            type="text"
            placeholder="NAB-10234"
            autoCapitalize="characters"
            className="field-input h-12 w-full px-4 text-sm uppercase placeholder:normal-case"
            aria-invalid={Boolean(errors.orderCode)}
            aria-describedby={errors.orderCode ? 'lookup-code-error' : undefined}
            {...register('orderCode')}
          />
          {errors.orderCode ? (
            <p id="lookup-code-error" role="alert" className="mt-1.5 text-xs font-semibold text-destructive">
              {errors.orderCode.message}
            </p>
          ) : null}
        </div>
      </div>

      {notFound ? (
        <p role="alert" className="mt-3 rounded-2xl border-2 border-pink-200 bg-pink-50 px-4 py-3 text-sm font-semibold text-ink">
          We could not match that order code with that email or phone. Check both and try again —
          the code looks like NAB-10234.
        </p>
      ) : null}

      <button type="submit" className="btn-pink mt-5 inline-flex h-13 w-full items-center justify-center gap-2 text-base">
        <Search className="size-5" aria-hidden="true" />
        Find my order
      </button>
      <p className="mt-3 text-xs leading-relaxed text-ink-soft">
        Preview tip: try <span className="font-bold text-ink">NAB-10234</span> with{' '}
        <span className="font-bold text-ink">fatima.yusuf@example.com</span>, or place an order to
        get your own code.
      </p>
    </form>
  )
}

function FoundOrder({ order }: { order: Order }) {
  return (
    <div className="mt-6 rounded-3xl border-2 border-pink-200 bg-cream p-4 md:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-display text-xl font-semibold text-ink">{order.order_code}</p>
          <p className="text-xs text-ink-soft">Placed {formatDate(order.created_at)}</p>
        </div>
        <StatusBadge status={order.status} />
      </div>
      <ul className="mt-3 space-y-1 text-sm text-ink-soft">
        {order.items.map((item) => (
          <li key={item.id}>
            {item.qty} × {item.name}{' '}
            <span className="text-ink-soft/80">
              ({item.color}, size {item.size})
            </span>
          </li>
        ))}
      </ul>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t-2 border-dashed border-pink-200 pt-3">
        <p className="font-display text-xl font-bold text-ink">{formatNaira(order.total)}</p>
        <Link
          href={`/orders/${order.order_code}`}
          className="btn-pink inline-flex h-11 items-center gap-2 px-5 text-sm"
        >
          View order & timeline
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
    </div>
  )
}

function LoginForm() {
  const [formError, setFormError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  })

  const onSubmit = (values: LoginFormValues) => {
    const result = customerLogin(values.email, values.password)
    if (!result.ok) {
      setFormError(result.error)
      return
    }
    setFormError(null)
    toast.success('Welcome back!', { description: 'Your orders are listed below.' })
  }

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="mt-4 space-y-4">
      <div>
        <label htmlFor="login-email" className="mb-1.5 block text-sm font-bold text-ink">
          Email
        </label>
        <input
          id="login-email"
          type="email"
          autoComplete="email"
          className="field-input h-12 w-full px-4 text-sm"
          aria-invalid={Boolean(errors.email)}
          {...register('email')}
        />
        {errors.email ? (
          <p role="alert" className="mt-1.5 text-xs font-semibold text-destructive">
            {errors.email.message}
          </p>
        ) : null}
      </div>
      <div>
        <label htmlFor="login-password" className="mb-1.5 block text-sm font-bold text-ink">
          Password
        </label>
        <input
          id="login-password"
          type="password"
          autoComplete="current-password"
          className="field-input h-12 w-full px-4 text-sm"
          aria-invalid={Boolean(errors.password)}
          {...register('password')}
        />
        {errors.password ? (
          <p role="alert" className="mt-1.5 text-xs font-semibold text-destructive">
            {errors.password.message}
          </p>
        ) : null}
      </div>
      {formError ? (
        <p role="alert" className="rounded-2xl border-2 border-pink-200 bg-pink-50 px-4 py-3 text-sm font-semibold text-ink">
          {formError}
        </p>
      ) : null}
      <button type="submit" className="btn-pink inline-flex h-12 w-full items-center justify-center text-sm">
        Log in
      </button>
    </form>
  )
}

function SignUpForm() {
  const [formError, setFormError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignUpFormValues>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { name: '', email: '', password: '' },
  })

  const onSubmit = (values: SignUpFormValues) => {
    const result = customerSignUp(values.name, values.email, values.password)
    if (!result.ok) {
      setFormError(result.error)
      return
    }
    setFormError(null)
    toast.success('Account created', { description: 'Orders placed with this email now show here.' })
  }

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="mt-4 space-y-4">
      <div>
        <label htmlFor="signup-name" className="mb-1.5 block text-sm font-bold text-ink">
          Full name
        </label>
        <input
          id="signup-name"
          type="text"
          autoComplete="name"
          className="field-input h-12 w-full px-4 text-sm"
          aria-invalid={Boolean(errors.name)}
          {...register('name')}
        />
        {errors.name ? (
          <p role="alert" className="mt-1.5 text-xs font-semibold text-destructive">
            {errors.name.message}
          </p>
        ) : null}
      </div>
      <div>
        <label htmlFor="signup-email" className="mb-1.5 block text-sm font-bold text-ink">
          Email
        </label>
        <input
          id="signup-email"
          type="email"
          autoComplete="email"
          className="field-input h-12 w-full px-4 text-sm"
          aria-invalid={Boolean(errors.email)}
          {...register('email')}
        />
        {errors.email ? (
          <p role="alert" className="mt-1.5 text-xs font-semibold text-destructive">
            {errors.email.message}
          </p>
        ) : null}
      </div>
      <div>
        <label htmlFor="signup-password" className="mb-1.5 block text-sm font-bold text-ink">
          Password
        </label>
        <input
          id="signup-password"
          type="password"
          autoComplete="new-password"
          className="field-input h-12 w-full px-4 text-sm"
          aria-invalid={Boolean(errors.password)}
          aria-describedby="signup-password-hint"
          {...register('password')}
        />
        {errors.password ? (
          <p role="alert" className="mt-1.5 text-xs font-semibold text-destructive">
            {errors.password.message}
          </p>
        ) : (
          <p id="signup-password-hint" className="mt-1.5 text-xs text-ink-soft">
            At least 6 characters. This demo account is stored in this browser only.
          </p>
        )}
      </div>
      {formError ? (
        <p role="alert" className="rounded-2xl border-2 border-pink-200 bg-pink-50 px-4 py-3 text-sm font-semibold text-ink">
          {formError}
        </p>
      ) : null}
      <button type="submit" className="btn-pink inline-flex h-12 w-full items-center justify-center text-sm">
        Create account
      </button>
    </form>
  )
}

function AccountPanel() {
  const { session, orders } = useDB()
  const [mode, setMode] = useState<'login' | 'signup'>('login')

  if (session?.role === 'customer') {
    const mine = ordersForCustomer(orders, session).sort((a, b) =>
      b.created_at.localeCompare(a.created_at),
    )
    return (
      <div className="rubber-card p-5 md:p-7">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="grid size-12 place-items-center rounded-full bg-pink-100 text-pink-600">
              <UserRound className="size-6" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-display text-2xl font-semibold text-ink">Hi, {session.name.split(' ')[0]}!</h2>
              <p className="text-sm text-ink-soft">{session.email}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              logout()
              toast('Logged out', { description: 'See you soon!' })
            }}
            className="btn-candy inline-flex h-10 items-center gap-2 px-4 text-xs"
          >
            <LogOut className="size-4" aria-hidden="true" />
            Log out
          </button>
        </div>

        <h3 className="mt-6 font-display text-lg font-semibold text-ink">Your orders</h3>
        {mine.length === 0 ? (
          <p className="mt-2 rounded-2xl bg-cream px-4 py-4 text-sm text-ink-soft">
            No orders on this account yet. Orders you place with {session.email} will show up here
            automatically.
          </p>
        ) : (
          <ul className="mt-3 space-y-3">
            {mine.map((order) => (
              <li key={order.id}>
                <Link
                  href={`/orders/${order.order_code}`}
                  onClick={() => grantOrderAccess(order.order_code)}
                  className="flex items-center justify-between gap-3 rounded-2xl border-2 border-pink-100 bg-white px-4 py-3 transition hover:border-pink-300 hover:bg-pink-50"
                >
                  <div className="min-w-0">
                    <p className="font-display text-base font-semibold text-ink">{order.order_code}</p>
                    <p className="truncate text-xs text-ink-soft">
                      {formatDate(order.created_at)} · {order.items.length} item
                      {order.items.length === 1 ? '' : 's'} · {formatNaira(order.total)}
                    </p>
                  </div>
                  <StatusBadge status={order.status} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    )
  }

  return (
    <div className="rubber-card p-5 md:p-7">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-semibold text-ink">Keep track of your orders</h2>
          <p className="mt-1 text-sm text-ink-soft">
            Create an account with the same email you use at checkout and every order shows up here.
          </p>
        </div>
        <ShieldCheck className="size-8 shrink-0 text-pink-400" aria-hidden="true" />
      </div>

      <div className="mt-5 grid grid-cols-2 gap-2 rounded-full border-2 border-pink-100 bg-cream p-1" role="group" aria-label="Account options">
        {(['login', 'signup'] as const).map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => setMode(option)}
            aria-pressed={mode === option}
            className={
              mode === option
                ? 'h-10 rounded-full bg-pink-500 text-sm font-bold text-white shadow-[0_3px_0_#b81e61]'
                : 'h-10 rounded-full text-sm font-bold text-ink-soft transition hover:bg-white hover:text-ink'
            }
          >
            {option === 'login' ? 'Log in' : 'Sign up'}
          </button>
        ))}
      </div>

      {mode === 'login' ? <LoginForm /> : <SignUpForm />}

      <p className="mt-4 rounded-2xl bg-cream px-4 py-3 text-xs leading-relaxed text-ink-soft">
        Demo mode: this account lives in your browser only. Real Nabs_ng accounts will be secured
        by Supabase Auth once the store is connected.
      </p>
    </div>
  )
}

export function OrdersLookup() {
  const [found, setFound] = useState<Order | null>(null)

  return (
    <div className="bg-cream">
      <div className="clog-holes border-b-2 border-pink-100">
        <div className="mx-auto max-w-7xl px-4 py-10 md:px-8 md:py-14">
          <p className="font-display text-sm font-semibold uppercase tracking-[0.2em] text-pink-500">
            My orders
          </p>
          <h1 className="mt-2 max-w-2xl text-4xl font-bold text-ink md:text-5xl">Where&apos;s my pair?</h1>
          <p className="mt-3 max-w-2xl text-ink-soft">
            Track a guest order with your order code, or sign in to see every order tied to your
            email. Status updates automatically while you wait.
          </p>
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 md:px-8 md:py-12 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="rounded-4xl border-[3px] border-pink-100 bg-white p-5 shadow-[inset_0_2px_0_#fff,0_10px_0_-2px_#ffe0ee] md:p-7">
          <div className="flex items-center gap-3">
            <span className="grid size-12 place-items-center rounded-2xl bg-pink-100 text-pink-600">
              <PackageSearch className="size-6" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-display text-2xl font-semibold text-ink">Find an order</h2>
              <p className="text-sm text-ink-soft">No account needed — just your code and contact.</p>
            </div>
          </div>
          <LookupForm onFound={setFound} />
          {found ? <FoundOrder order={found} /> : null}
        </div>

        <AccountPanel />
      </div>
    </div>
  )
}
