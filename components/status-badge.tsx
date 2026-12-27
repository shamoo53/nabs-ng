'use client'

import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Check, Clock, X } from 'lucide-react'

import { STATUS_META } from '@/lib/constants'
import type { OrderStatus } from '@/lib/types'
import { cn } from '@/lib/utils'

const STYLES: Record<OrderStatus, { badge: string; icon: typeof Clock }> = {
  pending: { badge: 'border-[#f2d187] bg-warn-bg text-warn', icon: Clock },
  paid: { badge: 'border-[#9fe0b5] bg-ok-bg text-ok', icon: Check },
  rejected: { badge: 'border-[#f3b0a8] bg-bad-bg text-bad', icon: X },
}

function PaidBurst() {
  const dots = [
    { x: -26, y: -18 },
    { x: 24, y: -22 },
    { x: 32, y: 4 },
    { x: -32, y: 8 },
    { x: 12, y: 24 },
    { x: -14, y: 24 },
  ]
  return (
    <span className="pointer-events-none absolute inset-0 grid place-items-center" aria-hidden="true">
      {dots.map((dot, index) => (
        <motion.span
          key={index}
          className="absolute size-2 rounded-full bg-pink-500"
          initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
          animate={{ x: dot.x, y: dot.y, scale: 0, opacity: 0 }}
          transition={{ duration: 0.7, delay: index * 0.04, ease: 'easeOut' }}
        />
      ))}
    </span>
  )
}

export function StatusBadge({
  status,
  className,
  celebrate = false,
  label,
}: {
  status: OrderStatus
  className?: string
  celebrate?: boolean
  label?: string
}) {
  const reduce = useReducedMotion()
  const meta = STATUS_META[status]
  const style = STYLES[status]
  const Icon = style.icon

  return (
    <span className={cn('relative inline-flex', className)}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={status}
          initial={reduce ? { opacity: 0 } : { scale: 0.6, opacity: 0, rotate: -6 }}
          animate={{ scale: 1, opacity: 1, rotate: 0 }}
          exit={reduce ? { opacity: 0 } : { scale: 0.6, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 430, damping: 22 }}
          className={cn(
            'relative z-10 inline-flex items-center gap-1.5 rounded-full border-2 px-3 py-1 text-xs font-bold uppercase tracking-wider',
            style.badge,
          )}
        >
          <Icon className="size-3.5" strokeWidth={3} aria-hidden="true" />
          {label ?? meta.label}
        </motion.span>
      </AnimatePresence>
      {celebrate && status === 'paid' && !reduce ? <PaidBurst /> : null}
    </span>
  )
}
