'use client'

import Link from 'next/link'
import { useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { FramePreview } from '@/components/frame-preview'
import { FRAMES, LAYOUTS, type LayoutKind } from '@/lib/frames'
import { cn } from '@/lib/utils'

const FILTERS: { id: 'all' | LayoutKind; label: string }[] = [
  { id: 'all', label: 'Semua' },
  { id: 'strip4', label: 'Strip 4' },
  { id: 'strip3', label: 'Strip 3' },
  { id: 'grid', label: 'Grid 2x2' },
  { id: 'polaroid', label: 'Polaroid' },
]

export function Collection() {
  const [filter, setFilter] = useState<'all' | LayoutKind>('all')
  const frames = filter === 'all' ? FRAMES : FRAMES.filter((f) => f.layout === filter)

  return (
    <section id="collection" className="bg-secondary/60 py-20">
      <div className="mx-auto max-w-6xl px-4 md:px-6">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-semibold tracking-[0.25em] text-primary">KOLEKSI FRAME</p>
            <h2 className="mt-3 font-serif text-4xl tracking-tight text-balance md:text-5xl">
              Pilih bingkai, <span className="italic">tentukan suasana.</span>
            </h2>
          </div>
          <div role="group" aria-label="Filter layout" className="flex flex-wrap gap-2">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                aria-pressed={filter === f.id}
                className={cn(
                  'rounded-full px-4 py-2 text-sm transition-colors',
                  filter === f.id ? 'bg-foreground text-background' : 'bg-card text-muted-foreground shadow-soft hover:text-foreground',
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {frames.map((frame) => (
            <li key={frame.id}>
              <Link
                href={`/studio?frame=${frame.id}`}
                className="group flex h-full flex-col rounded-3xl bg-card p-5 shadow-soft transition-all hover:-translate-y-1 hover:shadow-lift"
              >
                <div className="flex h-72 items-center justify-center rounded-2xl bg-background p-5">
                  <FramePreview
                    frame={frame}
                    className={cn(
                      'max-h-full shadow-soft transition-transform duration-500 group-hover:-rotate-2',
                      frame.layout === 'grid' || frame.layout === 'polaroid' ? 'w-full max-w-56' : 'h-full',
                    )}
                  />
                </div>
                <div className="mt-5 flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium text-muted-foreground">{LAYOUTS[frame.layout].label}</p>
                    <h3 className="mt-1 font-serif text-2xl">{frame.name}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{frame.tagline}</p>
                  </div>
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                    <ArrowUpRight className="size-4" aria-hidden="true" />
                    <span className="sr-only">Buka di studio</span>
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
