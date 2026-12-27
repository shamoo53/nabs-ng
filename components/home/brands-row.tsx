import { Reveal } from '@/components/reveal'

const BRANDS = [
  {
    name: 'Crocs',
    note: 'Clogs, bags and socks',
    text: 'The original foam clog family — plus the matching tote bags and soft socks we pair with them.',
  },
  {
    name: 'Skechers',
    note: 'Sneakers, slip-ons and walkers',
    text: 'Cushioned sneakers, slip-ons and walking shoes for people who spend the day on their feet.',
  },
]

export function BrandsRow() {
  return (
    <section className="bg-white py-14 md:py-20" aria-labelledby="brands-heading">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <Reveal className="text-center">
          <p className="font-display text-sm font-semibold uppercase tracking-[0.2em] text-pink-500">
            Brands we stock
          </p>
          <h2 id="brands-heading" className="mt-2 text-3xl font-bold text-ink md:text-4xl">
            Two names you know, one pink shop
          </h2>
        </Reveal>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {BRANDS.map((brand, index) => (
            <Reveal key={brand.name} delay={index * 0.08}>
              <div className="flex h-full items-start justify-between gap-5 rounded-[2rem] border-[3px] border-pink-100 bg-cream p-6 shadow-[inset_0_2px_0_#fff,0_8px_0_-2px_#ffe0ee]">
                <div>
                  <p className="font-display text-4xl font-bold leading-none text-ink md:text-5xl">
                    {brand.name}
                  </p>
                  <p className="mt-3 text-sm font-bold uppercase tracking-wider text-pink-600">
                    {brand.note}
                  </p>
                  <p className="mt-2 max-w-sm text-sm leading-relaxed text-ink-soft">{brand.text}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
        <p className="mt-5 text-center text-xs text-ink-soft">
          Brand names are used only to describe the products we stock. All product images are generic
          Nabs_ng placeholders.
        </p>
      </div>
    </section>
  )
}
