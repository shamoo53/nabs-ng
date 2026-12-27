'use client'

import { ArrowUpRight, MessageCircle } from 'lucide-react'
import Link from 'next/link'

import { Logo } from '@/components/logo'
import { WaveDivider } from '@/components/wave-divider'
import { CATEGORIES } from '@/lib/constants'
import { whatsappLink } from '@/lib/format'
import { useDB } from '@/lib/store'

export function SiteFooter() {
  const { settings } = useDB()
  const chatLink = whatsappLink(
    settings.whatsapp,
    'Hi Nabs_ng! I would like to ask about a pair of clogs.',
  )

  return (
    <footer className="bg-cream">
      <WaveDivider className="text-cream" />
      <div className="clog-holes">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 pb-10 pt-4 md:grid-cols-[1.5fr_1fr_1fr_1.3fr] md:px-8">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-ink-soft">
              Soft foam clogs, easy slides, sweet sandals and cheeky charms — made for Nigerian
              weather, Lagos traffic and long days on your feet.
            </p>
            <p className="mt-3 text-sm font-semibold text-ink">
              Pay by transfer. Upload your receipt. We confirm before dispatch.
            </p>
          </div>

          <div>
            <h3 className="font-display text-base font-semibold text-ink">Shop</h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link href="/shop" className="text-ink-soft transition hover:text-pink-600">
                  All products
                </Link>
              </li>
              {CATEGORIES.map((category) => (
                <li key={category}>
                  <Link
                    href={`/shop?category=${encodeURIComponent(category)}`}
                    className="text-ink-soft transition hover:text-pink-600"
                  >
                    {category}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-display text-base font-semibold text-ink">Help</h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link href="/orders" className="text-ink-soft transition hover:text-pink-600">
                  Track my order
                </Link>
              </li>
              <li>
                <Link href="/#how-it-works" className="text-ink-soft transition hover:text-pink-600">
                  How ordering works
                </Link>
              </li>
              <li>
                <Link href="/admin/login" className="text-ink-soft transition hover:text-pink-600">
                  Admin login
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-base font-semibold text-ink">Talk to us</h3>
            <p className="mt-3 text-sm text-ink-soft">
              Questions about sizing, colours or your order? We reply fast on WhatsApp.
            </p>
            <a
              href={chatLink}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-pink mt-4 inline-flex h-11 items-center gap-2 px-5 text-sm"
            >
              <MessageCircle className="size-4" aria-hidden="true" />
              Chat on WhatsApp
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </a>
            <p className="mt-3 text-xs text-ink-soft">
              Based in Lagos · delivering to all 36 states and the FCT
            </p>
          </div>
        </div>

        <div className="border-t-2 border-pink-100 px-4 py-5 md:px-8">
          <div className="mx-auto flex max-w-7xl flex-col gap-1.5 text-xs text-ink-soft md:flex-row md:items-center md:justify-between">
            <p>© 2026 Nabs_ng. Comfy feet, one pair at a time.</p>
            <p>Demo preview: orders and accounts are saved in this browser only.</p>
          </div>
        </div>
      </div>
    </footer>
  )
}
