import { SiteHeader } from '@/components/site/site-header'
import { Hero } from '@/components/site/hero'
import { Collection } from '@/components/site/collection'
import { GallerySection } from '@/components/site/gallery-section'
import { About, SiteFooter } from '@/components/site/about'

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main>
        <Hero />
        <Collection />
        <GallerySection />
        <About />
      </main>
      <SiteFooter />
    </>
  )
}
