import Link from 'next/link'

import { cn } from '@/lib/utils'

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      className={cn('size-9 shrink-0', className)}
      aria-hidden="true"
      focusable="false"
    >
      <rect width="40" height="40" rx="13" fill="#ff4f9a" />
      <rect x="4" y="4" width="32" height="32" rx="10" fill="none" stroke="#ff9ec7" strokeWidth="1.5" />
      <circle cx="13" cy="14" r="3" fill="#fff0f6" />
      <circle cx="20" cy="12.5" r="3" fill="#fff0f6" />
      <circle cx="27" cy="14" r="3" fill="#fff0f6" />
      <circle cx="16.5" cy="21" r="3" fill="#fff0f6" />
      <circle cx="23.5" cy="21" r="3" fill="#fff0f6" />
      <circle cx="13" cy="27.5" r="3" fill="#fff0f6" />
      <circle cx="20" cy="29" r="3" fill="#fff0f6" />
      <circle cx="27" cy="27.5" r="3" fill="#fff0f6" />
    </svg>
  )
}

export function Logo({
  className,
  href = '/',
  markClassName,
}: {
  className?: string
  href?: string
  markClassName?: string
}) {
  return (
    <Link
      href={href}
      className={cn('inline-flex items-center gap-2 rounded-2xl', className)}
      aria-label="Nabs_ng home"
    >
      <LogoMark className={markClassName} />
      <span className="font-display text-2xl font-bold leading-none tracking-tight text-ink">
        Nabs<span className="text-pink-500">_</span>ng
      </span>
    </Link>
  )
}
