import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="clog-holes flex min-h-dvh flex-col items-center justify-center bg-white px-4 py-16 text-center">
      <div className="rubber-card max-w-lg px-6 py-10 md:px-10">
        <p className="font-display text-sm font-semibold uppercase tracking-[0.2em] text-pink-500">
          Page not found
        </p>
        <h1 className="mt-3 text-4xl font-bold text-ink md:text-5xl">
          This page slipped out of its clog
        </h1>
        <p className="mt-3 text-ink-soft">
          The link may be old or mistyped. Let&apos;s get you back to something comfy.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn-pink inline-flex h-12 items-center gap-2 px-6 text-sm">
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back home
          </Link>
          <Link href="/shop" className="btn-candy inline-flex h-12 items-center px-6 text-sm">
            Browse the shop
          </Link>
        </div>
      </div>
    </div>
  )
}
