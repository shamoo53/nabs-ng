import { BadgeCheck, Banknote, Receipt, ShoppingBag } from 'lucide-react'

import { Reveal } from '@/components/reveal'
import { WaveDivider } from '@/components/wave-divider'

const STEPS = [
  {
    icon: ShoppingBag,
    title: 'Pick your pieces',
    text: 'Choose from clogs, bags, Skechers and socks, then pick your colour and size. Add charms if you are feeling extra.',
  },
  {
    icon: Banknote,
    title: 'Pay by transfer',
    text: 'At checkout you get our account details and your order ID. Send the exact total and use your order ID as the narration.',
  },
  {
    icon: Receipt,
    title: 'Upload your receipt',
    text: 'Snap or screenshot the transfer receipt and upload it at checkout. Images and PDFs up to 5 MB work fine.',
  },
  {
    icon: BadgeCheck,
    title: 'We confirm and dispatch',
    text: 'A human checks the transfer and marks your order Paid. If anything is off, we tell you exactly what to fix.',
  },
]

export function HowItWorks() {
  return (
    <section id="how-it-works" className="scroll-mt-24 bg-pink-50">
      <WaveDivider className="text-pink-50" flip />
      <div className="clog-holes pb-14 pt-6 md:pb-20">
        <div className="mx-auto max-w-7xl px-4 md:px-8">
          <Reveal className="mx-auto max-w-2xl text-center">
            <p className="font-display text-sm font-semibold uppercase tracking-[0.2em] text-pink-500">
              No card? No problem
            </p>
            <h2 className="mt-2 text-3xl font-bold text-ink md:text-5xl">
              From cart to doorstep in four easy steps
            </h2>
            <p className="mt-3 text-ink-soft">
              We keep it simple: bank transfer, upload your receipt, and a real person confirms
              your payment before your order ships.
            </p>
          </Reveal>

          <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, index) => (
              <Reveal key={step.title} delay={index * 0.08} className="h-full">
                <li className="relative flex h-full flex-col rounded-4xl border-[3px] border-pink-100 bg-white p-6 shadow-[inset_0_2px_0_#fff,0_8px_0_-2px_#ffc9e1]">
                  <div className="flex items-center justify-between">
                    <span className="grid size-12 place-items-center rounded-2xl bg-pink-500 text-white shadow-[0_4px_0_#b81e61]">
                      <step.icon className="size-6" strokeWidth={2.4} aria-hidden="true" />
                    </span>
                    <span
                      aria-hidden="true"
                      className="font-display text-5xl font-bold leading-none text-pink-100"
                    >
                      {index + 1}
                    </span>
                  </div>
                  <h3 className="mt-5 font-display text-xl font-semibold text-ink">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-soft">{step.text}</p>
                </li>
              </Reveal>
            ))}
          </ol>

          <p className="mt-8 text-center text-sm text-ink-soft">
            Keep your receipt handy until your order shows{' '}
            <span className="font-semibold text-ink">Paid</span>. If we reject a receipt, you can
            upload a new one from your order page.
          </p>
        </div>
      </div>
    </section>
  )
}
