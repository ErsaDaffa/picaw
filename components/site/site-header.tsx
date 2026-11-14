'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Camera, Menu, X } from 'lucide-react'
import { Logo } from '@/components/logo'

const NAV = [
  { href: '#home', label: 'Home' },
  { href: '#collection', label: 'Collection' },
  { href: '#gallery', label: 'Gallery' },
  { href: '#about', label: 'About' },
]

export function SiteHeader() {
  const [open, setOpen] = useState(false)
  return (
    <header className="sticky top-0 z-40 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 md:px-6">
        <Logo />
        <nav aria-label="Navigasi utama" className="hidden md:block">
          <ul className="flex items-center gap-1 rounded-full bg-card p-1 shadow-soft">
            {NAV.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className="block rounded-full px-4 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-2">
          <Link
            href="/studio"
            className="hidden items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-soft transition-transform hover:-translate-y-0.5 sm:inline-flex"
          >
            <Camera className="size-4" aria-hidden="true" />
            Enter The Booth
          </Link>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            className="flex size-10 items-center justify-center rounded-full bg-card shadow-soft md:hidden"
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
            <span className="sr-only">{open ? 'Tutup menu' : 'Buka menu'}</span>
          </button>
        </div>
      </div>
      {open && (
        <nav id="mobile-nav" aria-label="Navigasi seluler" className="px-4 pb-4 md:hidden">
          <ul className="flex flex-col gap-1 rounded-2xl bg-card p-2 shadow-soft">
            {NAV.map((item) => (
              <li key={item.href}>
                <a href={item.href} onClick={() => setOpen(false)} className="block rounded-xl px-4 py-3 text-sm hover:bg-secondary">
                  {item.label}
                </a>
              </li>
            ))}
            <li>
              <Link
                href="/studio"
                className="mt-1 flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-medium text-primary-foreground"
              >
                <Camera className="size-4" aria-hidden="true" />
                Enter The Booth
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  )
}
