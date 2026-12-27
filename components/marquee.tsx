import { Flower2, Sparkles } from 'lucide-react'

const WORDS = ['COMFY', 'COLOURFUL', 'CUSTOMISE', 'NABS_NG']

export function Marquee() {
  const sequence = [...WORDS, ...WORDS]
  return (
    <div className="marquee-mask group overflow-hidden bg-pink-500 py-3 text-white md:py-4" aria-hidden="true">
      <div className="flex w-max animate-marquee items-center gap-6 group-hover:[animation-play-state:paused] md:gap-10">
        {[0, 1].map((copy) => (
          <div key={copy} className="flex items-center gap-6 md:gap-10">
            {sequence.map((word, index) => {
              const Icon = index % 2 === 0 ? Flower2 : Sparkles
              return (
                <span key={`${copy}-${word}-${index}`} className="flex items-center gap-6 md:gap-10">
                  <span className="font-display text-lg font-semibold tracking-[0.18em] md:text-2xl">
                    {word}
                  </span>
                  <Icon className="size-5 md:size-6" strokeWidth={2.5} />
                </span>
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )
}
