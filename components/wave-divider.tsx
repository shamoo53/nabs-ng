import { cn } from '@/lib/utils'

export function WaveDivider({
  className,
  flip = false,
}: {
  className?: string
  flip?: boolean
}) {
  return (
    <div className={cn('w-full leading-none', flip && 'rotate-180', className)} aria-hidden="true">
      <svg
        viewBox="0 0 1440 56"
        preserveAspectRatio="none"
        className="block h-8 w-full md:h-14"
        focusable="false"
      >
        <path
          d="M0 24C140 56 250 4 420 22C590 40 710 6 880 18C1050 30 1180 54 1440 14V56H0Z"
          fill="currentColor"
        />
      </svg>
    </div>
  )
}
