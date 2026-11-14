import Link from 'next/link'
import { ArrowRight, Camera } from 'lucide-react'
import { FramePreview } from '@/components/frame-preview'
import { getFrame } from '@/lib/frames'

const POSES = ['/poses/pose-1.png', '/poses/pose-2.png', '/poses/pose-3.png', '/poses/pose-4.png']

function RoundSticker() {
  return (
    <div className="absolute -right-6 -top-6 size-28 rounded-full bg-primary text-primary-foreground shadow-lift md:-right-10 md:size-32">
      <svg viewBox="0 0 100 100" className="size-full animate-spin-slow" aria-hidden="true">
        <defs>
          <path id="sticker-circle" d="M50 50 m-36 0 a36 36 0 1 1 72 0 a36 36 0 1 1 -72 0" />
        </defs>
        <text fontSize="9.5" letterSpacing="2.6" fill="currentColor" fontWeight="600">
          <textPath href="#sticker-circle">SMILE • SNAP • REPEAT • PICAW •</textPath>
        </text>
      </svg>
      <span className="absolute inset-0 flex items-center justify-center font-serif text-2xl italic">4×</span>
    </div>
  )
}

export function Hero() {
  const frame = getFrame('warm-nostalgia')
  return (
    <section id="home" className="mx-auto grid max-w-6xl items-center gap-12 px-4 pb-20 pt-10 md:grid-cols-[1.15fr_1fr] md:px-6 md:pt-16">
      <div>
        <p className="text-xs font-semibold tracking-[0.25em] text-primary">ANALOG MEMORIES • DIGITAL EXPERIENCE</p>
        <h1 className="mt-5 font-serif text-5xl leading-[0.95] tracking-tight text-balance sm:text-6xl lg:text-7xl">
          Empat pose,
          <br />
          <span className="italic text-primary">satu kenangan</span>
          <br />
          yang hangat.
        </h1>
        <p className="mt-6 max-w-md leading-relaxed text-muted-foreground text-pretty">
          PiCaw Studio menghadirkan rasa photobooth klasik langsung di browsermu. Pilih frame, jepret bersama teman, hias
          dengan stiker & coretan, lalu cetak dalam resolusi tinggi.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/studio"
            className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 font-medium text-primary-foreground shadow-soft transition-transform hover:-translate-y-0.5"
          >
            <Camera className="size-4" aria-hidden="true" />
            Enter The Booth
          </Link>
          <a
            href="#collection"
            className="inline-flex items-center gap-2 rounded-full bg-card px-6 py-3 font-medium shadow-soft transition-transform hover:-translate-y-0.5"
          >
            Explore Frames
            <ArrowRight className="size-4" aria-hidden="true" />
          </a>
        </div>
        <dl className="mt-12 flex gap-10">
          {[
            ['7', 'frame kurasi'],
            ['5', 'filter real-time'],
            ['3×', 'resolusi cetak'],
          ].map(([value, label]) => (
            <div key={label}>
              <dt className="sr-only">{label}</dt>
              <dd className="font-serif text-3xl">{value}</dd>
              <dd className="text-xs text-muted-foreground">{label}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="relative mx-auto w-full max-w-[18rem] md:max-w-[20rem]">
        <div className="absolute -left-10 top-10 hidden h-[85%] w-[80%] -rotate-6 rounded-sm bg-card shadow-soft md:block" aria-hidden="true" />
        <div className="relative rotate-2 shadow-lift transition-transform duration-500 hover:rotate-0">
          <FramePreview frame={frame} photos={POSES} caption="besties ♡" className="rounded-sm" />
        </div>
        <RoundSticker />
      </div>
    </section>
  )
}
