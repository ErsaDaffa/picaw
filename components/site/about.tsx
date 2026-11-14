import Link from 'next/link'
import { Camera, Download, Palette, Sparkles } from 'lucide-react'

const STEPS = [
  { icon: Palette, title: 'Pilih frame', text: 'Tujuh bingkai kurasi dengan warna dan motif yang bisa kamu ubah.' },
  { icon: Camera, title: 'Jepret pose', text: 'Webcam live, filter real-time, dan hitung mundur yang santai.' },
  { icon: Sparkles, title: 'Hias bebas', text: 'Stiker, caption, dan coretan kuas langsung di atas strip.' },
  { icon: Download, title: 'Simpan', text: 'PNG resolusi tinggi, boomerang GIF, atau pajang di galeri.' },
]

export function About() {
  return (
    <section id="about" className="bg-secondary/60 py-20">
      <div className="mx-auto grid max-w-6xl gap-12 px-4 md:grid-cols-2 md:px-6">
        <div>
          <p className="text-xs font-semibold tracking-[0.25em] text-primary">TENTANG KAMI</p>
          <h2 className="mt-3 font-serif text-4xl leading-tight tracking-tight text-balance md:text-5xl">
            Kami rindu suara <span className="italic">klik</span> dan cetakan yang masih hangat.
          </h2>
          <p className="mt-6 max-w-md leading-relaxed text-muted-foreground">
            PiCaw Studio lahir dari kecintaan pada photobooth kertas di sudut mal dan stasiun. Semua foto diproses di
            browsermu — kamera tidak pernah direkam ke server kecuali kamu memilih menyimpannya ke galeri publik.
          </p>
          <Link href="/studio" className="mt-8 inline-flex rounded-full bg-foreground px-6 py-3 text-sm font-medium text-background">
            Mulai sesi foto
          </Link>
        </div>
        <ol className="grid gap-4 sm:grid-cols-2">
          {STEPS.map((step, i) => (
            <li key={step.title} className="rounded-3xl bg-card p-6 shadow-soft">
              <div className="flex items-center justify-between">
                <span className="flex size-10 items-center justify-center rounded-full bg-accent text-primary">
                  <step.icon className="size-5" aria-hidden="true" />
                </span>
                <span className="font-serif text-3xl italic text-muted-foreground/50">0{i + 1}</span>
              </div>
              <h3 className="mt-5 font-serif text-xl">{step.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

export function SiteFooter() {
  return (
    <footer className="bg-[#231F1D] text-[#F6F0E6]">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-10 md:flex-row md:px-6">
        <p className="font-serif text-2xl">
          PiCaw <span className="italic text-[#E58A63]">Studio</span> • 2026
        </p>
        <p className="text-sm text-[#F6F0E6]/60">Analog memories, digital experience.</p>
      </div>
    </footer>
  )
}
