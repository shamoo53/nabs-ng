import { Star } from 'lucide-react'

import { Reveal } from '@/components/reveal'

const REVIEWS = [
  {
    quote:
      'Ordered the original clogs on Friday and they got to me in Surulere on Sunday. I uploaded my transfer receipt and they confirmed it the same evening. My feet have never been happier.',
    name: 'Damilola A.',
    city: 'Lagos',
  },
  {
    quote:
      'I added the tote bag and three pairs of socks to my clog order. The set total updated as I picked and everything arrived together, properly wrapped.',
    name: 'Amaka O.',
    city: 'Abuja',
  },
  {
    quote:
      'The Skechers walkers are now my work shoes. I sent my usual size on WhatsApp before ordering and they told me exactly what to pick.',
    name: 'Ibrahim S.',
    city: 'Kano',
  },
]

export function Testimonials() {
  return (
    <section className="bg-pink-50 py-14 md:py-20" aria-labelledby="testimonials-heading">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="font-display text-sm font-semibold uppercase tracking-[0.2em] text-pink-500">
            Words from the crew
          </p>
          <h2 id="testimonials-heading" className="mt-2 text-3xl font-bold text-ink md:text-5xl">
            Loved from Lagos to Kano
          </h2>
        </Reveal>

        <div className="mt-9 grid gap-5 md:grid-cols-3">
          {REVIEWS.map((review, index) => (
            <Reveal key={review.name} delay={index * 0.08} className="h-full">
              <figure className="flex h-full flex-col rounded-[2rem] border-[3px] border-pink-100 bg-white p-6 shadow-[inset_0_2px_0_#fff,0_8px_0_-2px_#ffc9e1]">
                <div className="flex items-center gap-1 text-pink-500" aria-hidden="true">
                  {Array.from({ length: 5 }).map((_, starIndex) => (
                    <Star key={starIndex} className="size-4 fill-current" />
                  ))}
                </div>
                <span className="sr-only">Rated 5 out of 5</span>
                <blockquote className="mt-4 flex-1 text-base leading-relaxed text-ink">
                  “{review.quote}”
                </blockquote>
                <figcaption className="mt-5 border-t-2 border-dashed border-pink-100 pt-4">
                  <p className="font-display text-lg font-semibold text-ink">{review.name}</p>
                  <p className="text-sm text-ink-soft">{review.city}</p>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
