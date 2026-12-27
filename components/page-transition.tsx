'use client'

import { motion, useReducedMotion } from 'motion/react'
import { usePathname } from 'next/navigation'
import { useEffect, useState, type ReactNode } from 'react'

import { DEPARTMENTS } from '@/lib/constants'

/** Remember the last department visited so the next one slides in from the right direction. */
let lastDepartmentIndex: number | null = null

function departmentIndex(pathname: string) {
  const match = /^\/departments\/([^/]+)/.exec(pathname)
  if (!match) return null
  const index = DEPARTMENTS.indexOf(match[1] as (typeof DEPARTMENTS)[number])
  return index === -1 ? null : index
}

export function PageTransition({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion()
  const pathname = usePathname()

  const [offset] = useState(() => {
    const current = departmentIndex(pathname)
    if (current === null || lastDepartmentIndex === null || lastDepartmentIndex === current) {
      return 0
    }
    // Moving to a later department (Clogs → Bags) slides the new page in from the right.
    return current > lastDepartmentIndex ? 60 : -60
  })

  useEffect(() => {
    const current = departmentIndex(pathname)
    if (current !== null) lastDepartmentIndex = current
  }, [pathname])

  return (
    <motion.div
      initial={reduce ? { opacity: 0 } : { opacity: 0, x: offset, y: offset === 0 ? 12 : 0 }}
      animate={{ opacity: 1, x: 0, y: 0 }}
      transition={{ duration: reduce ? 0.15 : 0.42, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}
