'use client'

import { AnimatePresence, motion, useReducedMotion } from 'motion/react'

import { colorFilter } from '@/lib/constants'
import { cn } from '@/lib/utils'

export function ProductImage({
  src,
  alt,
  color,
  className,
  imgClassName,
  priority = false,
}: {
  src: string
  alt: string
  color?: string
  className?: string
  imgClassName?: string
  priority?: boolean
}) {
  const reduce = useReducedMotion()
  const filter = color ? colorFilter(color) : 'none'
  const isMulticolor = color === 'Multicolor'

  return (
    <div className={cn('relative overflow-hidden bg-pink-50', className)}>
      <AnimatePresence initial={false}>
        <motion.img
          key={`${src}|${color ?? 'default'}`}
          src={src}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          className={cn('absolute inset-0 size-full object-cover', imgClassName)}
          style={{ filter: isMulticolor || filter === 'none' ? undefined : filter }}
          initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0 }}
          transition={{ duration: reduce ? 0.15 : 0.38, ease: 'easeOut' }}
        />
      </AnimatePresence>
    </div>
  )
}
