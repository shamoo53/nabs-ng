'use client'

import { Dialog } from '@base-ui/react/dialog'
import { X } from 'lucide-react'
import type { ReactNode } from 'react'

import { cn } from '@/lib/utils'

export function Modal({
  open,
  onOpenChange,
  title,
  description,
  children,
  className,
  size = 'md',
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: string
  children: ReactNode
  className?: string
  size?: 'sm' | 'md' | 'lg' | 'xl'
}) {
  const widths = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-3xl',
    xl: 'max-w-5xl',
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-[70] bg-ink/45 backdrop-blur-[3px] duration-200 animate-in fade-in-0" />
        <div className="pointer-events-none fixed inset-0 z-[71] flex items-center justify-center overflow-y-auto p-3 sm:p-6">
          <Dialog.Popup
            className={cn(
              'pointer-events-auto relative my-auto w-full rounded-3xl border-[3px] border-pink-100 bg-white p-5 shadow-[0_30px_60px_-20px_rgba(42,18,32,0.45)] outline-none duration-200 animate-in fade-in-0 zoom-in-95 slide-in-from-bottom-2 sm:p-7',
              widths[size],
              className,
            )}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <Dialog.Title className="font-display text-2xl font-semibold text-ink">
                  {title}
                </Dialog.Title>
                {description ? (
                  <Dialog.Description className="mt-1 text-sm text-ink-soft">
                    {description}
                  </Dialog.Description>
                ) : null}
              </div>
              <Dialog.Close
                aria-label="Close dialog"
                className="grid size-9 shrink-0 place-items-center rounded-full border-2 border-pink-200 bg-white text-ink transition hover:bg-pink-50"
              >
                <X className="size-4" aria-hidden="true" />
              </Dialog.Close>
            </div>
            <div className="mt-5">{children}</div>
          </Dialog.Popup>
        </div>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
