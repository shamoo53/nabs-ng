import Link from 'next/link'

import { Reveal } from '@/components/reveal'

const POSTS = [
  {
    image: '/images/hero-clog.png',
    alt: 'Pink clog decorated with heart, flower and star charms',
    href: '/shop?department=clogs&type=Jibbitz%20charms',
    caption: 'Charm overload on the original clog',
  },
  {
    image: '/images/products/tote-bag.png',
    alt: 'Pink rubber tote bag with cut-out holes',
    href: '/departments/bags',
    caption: 'Beach day, sorted',
  },
  {
    image: '/images/products/skechers-runner.png',
    alt: 'Pink and white chunky runner sneaker',
    href: '/departments/skechers',
    caption: 'Kicks that keep up',
  },
  {
    image: '/images/products/sock-charm.png',
    alt: 'Pair of pink crew socks with colourful charms',
    href: '/departments/socks',
    caption: 'Socks with a little extra',
  },
  {
    image: '/images/products/platform-clog.png',
    alt: 'Pink platform clog',
    href: '/shop?department=clogs&type=Platform%20clogs',
    caption: 'Four centimetres of confidence',
  },
  {
    image: '/images/products/crossbody-bag.png',
    alt: 'Pink rubber crossbody bag',
    href: '/departments/bags',
    caption: 'Hands free, colour full',
  },
]

export function InstagramGallery() {
  return (
    <section className="bg-white py-14 md:py-20" aria-labelledby="gallery-heading">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <Reveal className="flex flex-col gap-2 text-center">
          <p className="font-display text-sm font-semibold uppercase tracking-[0.2em] text-pink-500">
            @nabs_ng on the feed
          </p>
          <h2 id="gallery-heading" className="text-3xl font-bold text-ink md:text-4xl">
            Straight from our camera roll
          </h2>
        </Reveal>

        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {POSTS.map((post, index) => (
            <Reveal key={`${post.image}-${index}`} delay={index * 0.05}>
              <Link
                href={post.href}
                aria-label={post.caption}
                className="group relative block aspect-square overflow-hidden rounded-[1.75rem] border-[3px] border-pink-100 bg-pink-50 focus-visible:outline-offset-4"
              >
                <img
                  src={post.image}
                  alt={post.alt}
                  loading="lazy"
                  decoding="async"
                  className="size-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <span className="absolute inset-x-0 bottom-0 translate-y-2 bg-gradient-to-t from-ink/85 to-transparent p-3 text-xs font-semibold text-white opacity-0 transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100">
                  {post.caption}
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
