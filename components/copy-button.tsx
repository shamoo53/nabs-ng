'use client'

import { Check, Copy } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'

import { copyText } from '@/lib/copy'
import { cn } from '@/lib/utils'

export function CopyButton({
  value,
  label,
  className,
  showText = true,
}: {
  value: string
  label: string
  className?: string
  showText?: boolean
}) {
  const [copied, setCopied] = useState(false)
  const timer = useRef<number | null>(null)

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current)
    },
    [],
  )

  const handleCopy = async () => {
    const ok = await copyText(value)
    if (!ok) {
      toast.error('Could not copy automatically', {
        description: 'Select the text and copy it manually.',
      })
      return
    }
    setCopied(true)
    toast.success(`${label} copied`, { description: value, duration: 2200 })
    if (timer.current) window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setCopied(false), 1800)
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={`Copy ${label.toLowerCase()}`}
      className={cn(
        'inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-full border-2 border-pink-200 bg-white px-3.5 text-xs font-bold text-ink transition hover:bg-pink-50 active:translate-y-0.5',
        className,
      )}
    >
      {copied ? (
        <Check className="size-4 text-pink-600" strokeWidth={3} aria-hidden="true" />
      ) : (
        <Copy className="size-4" aria-hidden="true" />
      )}
      {showText ? <span>{copied ? 'Copied' : 'Copy'}</span> : null}
    </button>
  )
}
