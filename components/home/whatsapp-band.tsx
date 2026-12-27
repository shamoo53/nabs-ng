'use client'

import { MessageCircle } from 'lucide-react'

import { Reveal } from '@/components/reveal'
import { whatsappLink } from '@/lib/format'
import { useDB } from '@/lib/store'

export function WhatsappBand() {
  const { settings } = useDB()
  const link = whatsappLink(
    settings.whatsapp,
    'Hi Nabs_ng! I need help choosing a size.',
  )

  return (
    <section className="bg-white py-14 md:py-20">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <Reveal>
          <div className="clog-holes-strong relative overflow-hidden rounded-[2.5rem] border-[3px] border-pink-200 bg-pink-100 px-6 py-10 md:px-12 md:py-14">
            <div className="relative flex flex-col items-start gap-6 md:flex-row md:items-center md:justify-between">
              <div className="max-w-xl">
                <h2 className="text-3xl font-bold text-ink md:text-4xl">
                  Not sure about your size?
                </h2>
                <p className="mt-3 text-base leading-relaxed text-ink-soft">
                  Send us a quick WhatsApp message with your usual shoe size and we will tell you
                  exactly which Nabs to pick. We also help with colours, gifting and bulk orders.
                </p>
              </div>
              <a
                href={link}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-pink inline-flex h-14 shrink-0 items-center gap-2 px-7 text-base"
              >
                <MessageCircle className="size-5" aria-hidden="true" />
                Chat with us on WhatsApp
              </a>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
