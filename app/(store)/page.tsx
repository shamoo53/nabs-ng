import { BestSellers } from '@/components/home/best-sellers'
import { BrandsRow } from '@/components/home/brands-row'
import { BuildYourSet } from '@/components/home/build-your-set'
import { DepartmentGrid } from '@/components/home/department-grid'
import { Hero } from '@/components/home/hero'
import { HowItWorks } from '@/components/home/how-it-works'
import { InstagramGallery } from '@/components/home/instagram-gallery'
import { NewThisWeek } from '@/components/home/new-this-week'
import { Newsletter } from '@/components/home/newsletter'
import { Testimonials } from '@/components/home/testimonials'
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
      <DepartmentGrid />
      <BuildYourSet />
      <NewThisWeek />
      <BestSellers />
      <BrandsRow />
      <HowItWorks />
      <Testimonials />
      <WhatsappBand />
      <InstagramGallery />
      <Newsletter />
    </>
  )
}
