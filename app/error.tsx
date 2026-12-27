'use client'

import { RotateCcw } from 'lucide-react'
import Link from 'next/link'

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="clog-holes flex min-h-dvh flex-col items-center justify-center bg-white px-4 py-16 text-center">
      <div className="rubber-card max-w-lg px-6 py-10 md:px-10">
        <p className="font-display text-sm font-semibold uppercase tracking-[0.2em] text-pink-500">
          Something went wrong
        </p>
        <h1 className="mt-3 text-4xl font-bold text-ink md:text-5xl">
          That step tripped over its own laces
        </h1>
        <p className="mt-3 text-ink-soft">
          Nothing was lost — your bag and orders are saved in this browser. Try the step again, or
          head back to the shop.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={reset} className="btn-pink inline-flex h-12 items-center gap-2 px-6 text-sm">
            <RotateCcw className="size-4" aria-hidden="true" />
            Try again
          </button>
          <Link href="/" className="btn-candy inline-flex h-12 items-center px-6 text-sm">
            Back home
          </Link>
        </div>
      </div>
    </div>
  )
}
