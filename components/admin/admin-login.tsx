'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft, Eye, EyeOff, Lock, ShieldCheck, Sparkles } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'

import { LogoMark } from '@/components/logo'
import { DEMO_ADMIN } from '@/lib/constants'
import { loginSchema, type LoginFormValues } from '@/lib/schemas'
import { adminLogin, useDB } from '@/lib/store'

export function AdminLogin() {
  const router = useRouter()
  const { session } = useDB()
  const [formError, setFormError] = useState<string | null>(null)
  const [showPassword, setShowPassword] = useState(false)
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  })

  useEffect(() => {
    if (session?.role === 'admin') router.replace('/admin')
  }, [session, router])

  const onSubmit = (values: LoginFormValues) => {
    const result = adminLogin(values.email, values.password)
    if (!result.ok) {
      setFormError(result.error)
      return
    }
    setFormError(null)
    toast.success('Welcome back, Nabs Admin', { description: 'Pending receipts are waiting for review.' })
    router.replace('/admin')
  }

  const fillDemo = () => {
    setValue('email', DEMO_ADMIN.email, { shouldValidate: true })
    setValue('password', DEMO_ADMIN.password, { shouldValidate: true })
    setFormError(null)
  }

  return (
    <div className="grid min-h-dvh bg-white lg:grid-cols-[0.95fr_1.05fr]">
      <div className="relative hidden flex-col justify-between overflow-hidden bg-pink-500 p-10 lg:flex">
        <div aria-hidden="true" className="clog-holes pointer-events-none absolute inset-0 opacity-30" />

        <div className="relative flex items-center gap-2.5">
          <LogoMark className="size-11 rounded-2xl ring-4 ring-white/30" />
          <span className="font-display text-2xl font-bold text-white">Nabs_ng</span>
        </div>

        <div className="relative">
          <div className="sticker w-fit -rotate-2 rounded-full bg-white px-4 py-2 text-xs font-bold uppercase tracking-wider text-pink-600">
            Admin studio
          </div>
          <h1 className="mt-5 max-w-md text-5xl font-bold leading-[1.02] text-white">
            Confirm the transfer. Make someone&apos;s day.
          </h1>
          <p className="mt-4 max-w-sm text-base leading-relaxed text-white/90">
            Review receipts, mark orders paid with one tap, keep the catalog fresh and watch every
            naira that lands.
          </p>
        </div>

        <p className="relative text-sm font-semibold text-white/80">
          One human check before every dispatch.
        </p>
      </div>

      <div className="flex items-center justify-center px-4 py-12 sm:px-8">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center justify-between lg:hidden">
            <div className="flex items-center gap-2.5">
              <LogoMark className="size-10" />
              <span className="font-display text-2xl font-bold text-ink">
                Nabs<span className="text-pink-500">_</span>ng
              </span>
            </div>
            <span className="rounded-full bg-pink-100 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-pink-700">
              Admin
            </span>
          </div>

          <div className="rounded-4xl border-[3px] border-pink-100 bg-white p-6 shadow-[inset_0_2px_0_#fff,0_10px_0_-2px_#ffe0ee,0_26px_40px_-30px_rgba(230,51,127,0.6)] md:p-8">
            <span className="grid size-14 place-items-center rounded-2xl bg-pink-100 text-pink-600">
              <ShieldCheck className="size-7" aria-hidden="true" />
            </span>
            <h2 className="mt-4 text-3xl font-bold text-ink">Admin login</h2>
            <p className="mt-1.5 text-sm text-ink-soft">
              Sign in to review receipts, manage products and update bank details.
            </p>

            <form noValidate onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
              <div>
                <label htmlFor="admin-email" className="mb-1.5 block text-sm font-bold text-ink">
                  Email
                </label>
                <input
                  id="admin-email"
                  type="email"
                  autoComplete="username"
                  placeholder="admin@nabs.ng"
                  className="field-input h-12 w-full px-4 text-sm"
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? 'admin-email-error' : undefined}
                  {...register('email')}
                />
                {errors.email ? (
                  <p id="admin-email-error" role="alert" className="mt-1.5 text-xs font-semibold text-destructive">
                    {errors.email.message}
                  </p>
                ) : null}
              </div>

              <div>
                <label htmlFor="admin-password" className="mb-1.5 block text-sm font-bold text-ink">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    className="field-input h-12 w-full pl-4 pr-12 text-sm"
                    aria-invalid={Boolean(errors.password)}
                    aria-describedby={errors.password ? 'admin-password-error' : undefined}
                    {...register('password')}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    aria-pressed={showPassword}
                    className="absolute right-2 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full text-ink-soft transition hover:bg-pink-50 hover:text-ink"
                  >
                    {showPassword ? (
                      <EyeOff className="size-4" aria-hidden="true" />
                    ) : (
                      <Eye className="size-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
                {errors.password ? (
                  <p id="admin-password-error" role="alert" className="mt-1.5 text-xs font-semibold text-destructive">
                    {errors.password.message}
                  </p>
                ) : null}
              </div>

              {formError ? (
                <p role="alert" className="rounded-2xl border-2 border-pink-200 bg-pink-50 px-4 py-3 text-sm font-semibold text-ink">
                  {formError}
                </p>
              ) : null}

              <button type="submit" className="btn-pink inline-flex h-13 w-full items-center justify-center gap-2 text-base">
                <Lock className="size-4" aria-hidden="true" />
                Log in to admin
              </button>
            </form>

            <div className="mt-5 rounded-3xl border-2 border-dashed border-pink-200 bg-cream p-4">
              <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-pink-600">
                <Sparkles className="size-3.5" aria-hidden="true" />
                Demo credentials
              </p>
              <dl className="mt-2 space-y-1 text-sm">
                <div className="flex justify-between gap-3">
                  <dt className="text-ink-soft">Email</dt>
                  <dd className="font-mono text-xs font-bold text-ink sm:text-sm">{DEMO_ADMIN.email}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-ink-soft">Password</dt>
                  <dd className="font-mono text-xs font-bold text-ink sm:text-sm">{DEMO_ADMIN.password}</dd>
                </div>
              </dl>
              <button
                type="button"
                onClick={fillDemo}
                className="btn-candy mt-3 inline-flex h-10 w-full items-center justify-center text-xs"
              >
                Fill demo details
              </button>
              <p className="mt-2 text-[11px] leading-relaxed text-ink-soft">
                Demo mode only: this admin account lives in your browser. Production uses Supabase
                Auth with server-side admin checks.
              </p>
            </div>
          </div>

          <Link
            href="/"
            className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-ink-soft transition hover:text-pink-600"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to the store
          </Link>
        </div>
      </div>
    </div>
  )
}
