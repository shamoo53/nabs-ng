import { BestSellers } from '@/components/home/best-sellers'
import { Collections } from '@/components/home/collections'
import { Hero } from '@/components/home/hero'
import { HowItWorks } from '@/components/home/how-it-works'
import { WhatsappBand } from '@/components/home/whatsapp-band'
import { Marquee } from '@/components/marquee'

export default function HomePage() {
  return (
    <>
      <Hero />
      <div className="overflow-hidden py-2">
        <div className="-rotate-1 scale-[1.03]">
          <Marquee />
        </div>
      </div>
      <Collections />
      <BestSellers />
      <HowItWorks />
      <WhatsappBand />
    </>
  )
}
