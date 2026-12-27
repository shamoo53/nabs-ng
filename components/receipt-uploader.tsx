'use client'

import { FileText, Loader2, Upload, X } from 'lucide-react'
import { useRef, useState } from 'react'

import { prepareReceipt, type PreparedReceipt } from '@/lib/receipt'
import { cn } from '@/lib/utils'

export function ReceiptUploader({
  onReady,
  hint,
}: {
  onReady: (receipt: PreparedReceipt | null) => void
  hint?: string
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [receipt, setReceipt] = useState<PreparedReceipt | null>(null)
  const [busy, setBusy] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleFile = async (file: File | undefined) => {
    if (!file) return
    setError(null)
    setBusy(true)
    try {
      const prepared = await prepareReceipt(file)
      setReceipt(prepared)
      onReady(prepared)
    } catch (err) {
      setReceipt(null)
      onReady(null)
      setError(err instanceof Error ? err.message : 'We could not read that file. Please try another one.')
    } finally {
      setBusy(false)
    }
  }

  const removeReceipt = () => {
    setReceipt(null)
    setError(null)
    onReady(null)
    if (inputRef.current) inputRef.current.value = ''
  }

  return (
    <div>
      {receipt ? (
        <div className="flex items-center gap-3 rounded-3xl border-2 border-pink-200 bg-cream p-3">
          {receipt.kind === 'image' ? (
            <img
              src={receipt.url}
              alt="Uploaded payment receipt preview"
              className="size-20 shrink-0 rounded-2xl border-2 border-pink-100 bg-white object-cover"
            />
          ) : (
            <span className="grid size-20 shrink-0 place-items-center rounded-2xl border-2 border-pink-100 bg-white text-pink-500">
              <FileText className="size-8" aria-hidden="true" />
            </span>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-ink">{receipt.name}</p>
            <p className="text-xs text-ink-soft">
              {receipt.kind === 'pdf' ? 'PDF receipt' : 'Image receipt'} attached and ready to send
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="rounded-full border-2 border-pink-200 bg-white px-3 py-1 text-xs font-bold text-ink transition hover:bg-pink-50"
              >
                Replace
              </button>
              <button
                type="button"
                onClick={removeReceipt}
                className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold text-pink-600 transition hover:bg-pink-50"
              >
                <X className="size-3.5" aria-hidden="true" />
                Remove
              </button>
            </div>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          onDragOver={(event) => {
            event.preventDefault()
            setDragging(true)
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault()
            setDragging(false)
            void handleFile(event.dataTransfer.files?.[0])
          }}
          disabled={busy}
          className={cn(
            'flex w-full flex-col items-center gap-2 rounded-3xl border-[3px] border-dashed px-4 py-7 text-center transition',
            dragging
              ? 'border-pink-500 bg-pink-100'
              : 'border-pink-200 bg-cream hover:border-pink-400 hover:bg-pink-50',
          )}
        >
          <span className="grid size-12 place-items-center rounded-full bg-white text-pink-500 shadow-[0_3px_0_#ffc9e1]">
            {busy ? (
              <Loader2 className="size-5 animate-spin" aria-hidden="true" />
            ) : (
              <Upload className="size-5" aria-hidden="true" />
            )}
          </span>
          <span className="font-display text-base font-semibold text-ink">
            {busy ? 'Reading your receipt…' : 'Upload your payment receipt'}
          </span>
          <span className="max-w-sm text-xs leading-relaxed text-ink-soft">
            Drag and drop here, or click to choose a file. JPG, PNG, WEBP, GIF or PDF up to 5 MB.
          </span>
        </button>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif,application/pdf"
        className="sr-only"
        tabIndex={-1}
        aria-label="Payment receipt file"
        onChange={(event) => {
          void handleFile(event.target.files?.[0])
          event.target.value = ''
        }}
      />

      {error ? (
        <p role="alert" className="mt-2 text-sm font-semibold text-destructive">
          {error}
        </p>
      ) : hint ? (
        <p className="mt-2 text-xs text-ink-soft">{hint}</p>
      ) : null}
    </div>
  )
}
