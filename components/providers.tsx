'use client'

import { CircleAlert, CircleCheck, Info } from 'lucide-react'
import { MotionConfig } from 'motion/react'
import type { ReactNode } from 'react'
import { Toaster } from 'sonner'

import { CartDrawer } from '@/components/cart/cart-drawer'
import { Preloader } from '@/components/preloader'

export function Providers({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <Preloader />
      {children}
      <CartDrawer />
      <Toaster
        position="top-center"
        offset={16}
        gap={10}
        toastOptions={{
          duration: 3800,
          classNames: {
            toast:
              '!rounded-2xl !border-2 !border-pink-200 !bg-white !font-sans !text-ink !shadow-[0_22px_45px_-24px_rgba(230,51,127,0.65)] !gap-2',
            title: '!font-semibold !text-ink',
            description: '!text-ink-soft',
            icon: '!text-pink-500',
            actionButton: '!rounded-full !bg-pink-500 !text-white !font-semibold',
            cancelButton: '!rounded-full !bg-pink-50 !text-ink !font-semibold',
            closeButton: '!border-pink-200 !bg-white !text-ink',
          },
        }}
        icons={{
          success: <CircleCheck className="size-5 text-pink-500" aria-hidden="true" />,
          error: <CircleAlert className="size-5 text-pink-500" aria-hidden="true" />,
          info: <Info className="size-5 text-pink-500" aria-hidden="true" />,
          warning: <CircleAlert className="size-5 text-pink-500" aria-hidden="true" />,
        }}
      />
    </MotionConfig>
  )
}
