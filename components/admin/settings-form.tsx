'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { Banknote, MessageCircle, RotateCcw, Save } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'

import { CopyButton } from '@/components/copy-button'
import { Modal } from '@/components/modal'
import { DEMO_ADMIN } from '@/lib/constants'
import { formatNaira, whatsappLink } from '@/lib/format'
import { settingsSchema, type SettingsFormValues } from '@/lib/schemas'
import { adminLogin, resetDemoData, updateSettings, useDB } from '@/lib/store'
import type { Settings } from '@/lib/types'

function toValues(settings: Settings): SettingsFormValues {
  return {
    bank_name: settings.bank_name,
    account_number: settings.account_number,
    account_name: settings.account_name,
    whatsapp: settings.whatsapp,
    delivery_fee: String(settings.delivery_fee),
  }
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null
  return (
    <p id={id} role="alert" className="mt-1.5 text-xs font-semibold text-destructive">
      {message}
    </p>
  )
}

export function SettingsForm() {
  const { settings, session } = useDB()
  const [resetOpen, setResetOpen] = useState(false)
  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<SettingsFormValues>({
    resolver: zodResolver(settingsSchema),
    defaultValues: toValues(settings),
  })

  useEffect(() => {
    reset(toValues(settings))
  }, [settings, reset])

  const preview = watch()
  const previewFee = Number(preview.delivery_fee)
  const previewLink = whatsappLink(
    preview.whatsapp || settings.whatsapp,
    'Hi Nabs_ng! I would like to ask about a pair of clogs.',
  )

  const onSubmit = (values: SettingsFormValues) => {
    updateSettings({
      bank_name: values.bank_name.trim(),
      account_number: values.account_number.trim(),
      account_name: values.account_name.trim(),
      whatsapp: values.whatsapp.trim(),
      delivery_fee: Number(values.delivery_fee),
    })
    toast.success('Checkout settings saved', {
      description: 'Customers now see these bank details on the payment step.',
    })
  }

  const handleReset = () => {
    const wasAdmin = session?.role === 'admin'
    resetDemoData()
    if (wasAdmin) adminLogin(DEMO_ADMIN.email, DEMO_ADMIN.password)
    setResetOpen(false)
    toast.success('Demo data reset', {
      description: 'Products, orders, bank details and demo accounts are back to the original sample.',
    })
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
      <section
        aria-labelledby="settings-heading"
        className="rounded-4xl border-[3px] border-pink-100 bg-white p-5 shadow-[inset_0_2px_0_#fff,0_10px_0_-2px_#ffe0ee] md:p-6"
      >
        <h2 id="settings-heading" className="font-display text-2xl font-semibold text-ink">
          Checkout & bank details
        </h2>
        <p className="mt-1 text-sm text-ink-soft">
          These are the account details customers see on the payment step. The delivery fee is added
          to every order at checkout.
        </p>

        <form noValidate onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="settings-bank" className="mb-1.5 block text-sm font-bold text-ink">
                Bank name
              </label>
              <input
                id="settings-bank"
                type="text"
                className="field-input h-12 w-full px-4 text-sm"
                aria-invalid={Boolean(errors.bank_name)}
                aria-describedby={errors.bank_name ? 'settings-bank-error' : undefined}
                {...register('bank_name')}
              />
              <FieldError id="settings-bank-error" message={errors.bank_name?.message} />
            </div>
            <div>
              <label htmlFor="settings-account-number" className="mb-1.5 block text-sm font-bold text-ink">
                Account number
              </label>
              <input
                id="settings-account-number"
                type="text"
                inputMode="numeric"
                maxLength={10}
                className="field-input h-12 w-full px-4 text-sm tracking-wide"
                aria-invalid={Boolean(errors.account_number)}
                aria-describedby={
                  errors.account_number ? 'settings-account-number-error' : 'settings-account-number-hint'
                }
                {...register('account_number')}
              />
              {errors.account_number ? (
                <FieldError id="settings-account-number-error" message={errors.account_number.message} />
              ) : (
                <p id="settings-account-number-hint" className="mt-1.5 text-xs text-ink-soft">
                  10-digit NUBAN.
                </p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="settings-account-name" className="mb-1.5 block text-sm font-bold text-ink">
              Account name
            </label>
            <input
              id="settings-account-name"
              type="text"
              className="field-input h-12 w-full px-4 text-sm"
              aria-invalid={Boolean(errors.account_name)}
              aria-describedby={errors.account_name ? 'settings-account-name-error' : undefined}
              {...register('account_name')}
            />
            <FieldError id="settings-account-name-error" message={errors.account_name?.message} />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="settings-whatsapp" className="mb-1.5 block text-sm font-bold text-ink">
                WhatsApp number
              </label>
              <input
                id="settings-whatsapp"
                type="tel"
                inputMode="tel"
                className="field-input h-12 w-full px-4 text-sm"
                aria-invalid={Boolean(errors.whatsapp)}
                aria-describedby={errors.whatsapp ? 'settings-whatsapp-error' : 'settings-whatsapp-hint'}
                {...register('whatsapp')}
              />
              {errors.whatsapp ? (
                <FieldError id="settings-whatsapp-error" message={errors.whatsapp.message} />
              ) : (
                <p id="settings-whatsapp-hint" className="mt-1.5 text-xs text-ink-soft">
                  Used for every “Chat on WhatsApp” button. 0801 234 5678 or 2348012345678.
                </p>
              )}
            </div>
            <div>
              <label htmlFor="settings-fee" className="mb-1.5 block text-sm font-bold text-ink">
                Delivery fee (₦)
              </label>
              <input
                id="settings-fee"
                type="number"
                inputMode="numeric"
                min={0}
                step={100}
                className="field-input h-12 w-full px-4 text-sm"
                aria-invalid={Boolean(errors.delivery_fee)}
                aria-describedby={errors.delivery_fee ? 'settings-fee-error' : 'settings-fee-hint'}
                {...register('delivery_fee')}
              />
              {errors.delivery_fee ? (
                <FieldError id="settings-fee-error" message={errors.delivery_fee.message} />
              ) : (
                <p id="settings-fee-hint" className="mt-1.5 text-xs text-ink-soft">
                  Flat fee added to every order.
                </p>
              )}
            </div>
          </div>

          <button type="submit" className="btn-pink inline-flex h-13 items-center justify-center gap-2 px-7 text-base">
            <Save className="size-5" aria-hidden="true" />
            Save settings
          </button>
        </form>
      </section>

      <div className="space-y-6">
        <section
          aria-labelledby="preview-heading"
          className="rounded-4xl border-[3px] border-pink-200 bg-white p-5 shadow-[inset_0_2px_0_#fff,0_10px_0_-2px_#ffe0ee] md:p-6"
        >
          <div className="flex items-center gap-3">
            <span className="grid size-11 place-items-center rounded-2xl bg-pink-100 text-pink-600">
              <Banknote className="size-5" aria-hidden="true" />
            </span>
            <div>
              <h2 id="preview-heading" className="font-display text-2xl font-semibold text-ink">
                What customers see
              </h2>
              <p className="text-sm text-ink-soft">Live preview of the payment step.</p>
            </div>
          </div>

          <div className="mt-4 rounded-3xl border-2 border-pink-200 bg-pink-50 p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-ink-soft">Send exactly</p>
            <p className="font-display text-3xl font-bold text-pink-600">
              {formatNaira((Number.isFinite(previewFee) ? previewFee : 0) + 18500)}
            </p>
            <p className="mt-1 text-xs text-ink-soft">
              Example: one {formatNaira(18500)} Original Clog plus {formatNaira(Number.isFinite(previewFee) ? previewFee : 0)}{' '}
              delivery.
            </p>
          </div>

          <dl className="mt-3 space-y-2.5">
            <div className="flex items-center justify-between gap-3 rounded-2xl border-2 border-pink-100 bg-white px-4 py-3">
              <div className="min-w-0">
                <dt className="text-[11px] font-bold uppercase tracking-wider text-ink-soft">Bank</dt>
                <dd className="truncate text-sm font-semibold text-ink">{preview.bank_name || '—'}</dd>
              </div>
            </div>
            <div className="flex items-center justify-between gap-3 rounded-2xl border-2 border-pink-100 bg-white px-4 py-3">
              <div className="min-w-0">
                <dt className="text-[11px] font-bold uppercase tracking-wider text-ink-soft">
                  Account number
                </dt>
                <dd className="truncate font-display text-xl font-bold tracking-wide text-ink">
                  {preview.account_number || '—'}
                </dd>
              </div>
              {preview.account_number ? (
                <CopyButton value={preview.account_number} label="Account number" />
              ) : null}
            </div>
            <div className="flex items-center justify-between gap-3 rounded-2xl border-2 border-pink-100 bg-white px-4 py-3">
              <div className="min-w-0">
                <dt className="text-[11px] font-bold uppercase tracking-wider text-ink-soft">
                  Account name
                </dt>
                <dd className="truncate text-sm font-semibold text-ink">{preview.account_name || '—'}</dd>
              </div>
            </div>
          </dl>

          <a
            href={previewLink}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-candy mt-4 inline-flex h-11 items-center gap-2 px-5 text-sm"
          >
            <MessageCircle className="size-4" aria-hidden="true" />
            Test the WhatsApp button
          </a>
        </section>

        <section
          aria-labelledby="demo-heading"
          className="rounded-4xl border-[3px] border-pink-100 bg-white p-5 shadow-[inset_0_2px_0_#fff,0_10px_0_-2px_#ffe0ee] md:p-6"
        >
          <h2 id="demo-heading" className="font-display text-2xl font-semibold text-ink">
            Demo data
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-ink-soft">
            Supabase is not connected to this project, so Nabs_ng is running in demo mode. Products,
            orders, receipts, settings and customer accounts are saved in this browser&apos;s local
            storage only. Resetting restores the sample catalog and orders, and signs you back in as
            the demo admin.
          </p>
          <button
            type="button"
            onClick={() => setResetOpen(true)}
            className="btn-candy mt-4 inline-flex h-11 items-center gap-2 px-5 text-sm"
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            Reset demo data
          </button>
        </section>
      </div>

      <Modal
        open={resetOpen}
        onOpenChange={setResetOpen}
        title="Reset all demo data?"
        description="This restores the sample products, sample orders, bank details and clears demo customer accounts on this browser. It cannot be undone."
        size="sm"
      >
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button type="button" onClick={() => setResetOpen(false)} className="btn-candy h-12 px-6 text-sm">
            Cancel
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-ink px-6 text-sm font-bold text-white shadow-[0_5px_0_rgba(42,18,32,0.35)] transition hover:bg-ink/90 active:translate-y-1 active:shadow-none"
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            Reset everything
          </button>
        </div>
      </Modal>
    </div>
  )
}
