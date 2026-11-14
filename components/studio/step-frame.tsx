import { ArrowRight, Check } from 'lucide-react'
import { FramePreview } from '@/components/frame-preview'
import { FRAMES, LAYOUTS, getFrame } from '@/lib/frames'
import { cn } from '@/lib/utils'

export function StepFrame({ frameId, onSelect, onNext }: { frameId: string; onSelect: (id: string) => void; onNext: () => void }) {
  const current = getFrame(frameId)
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
      <section aria-labelledby="pick-frame" className="rounded-3xl bg-card p-5 shadow-soft md:p-6">
        <h1 id="pick-frame" className="font-serif text-3xl">
          Pilih <span className="italic text-primary">frame</span> favoritmu
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">Warna dan motif masih bisa diubah di langkah dekorasi.</p>
        <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
          {FRAMES.map((frame) => {
            const selected = frame.id === frameId
            return (
              <li key={frame.id}>
                <button
                  type="button"
                  onClick={() => onSelect(frame.id)}
                  aria-pressed={selected}
                  className={cn(
                    'relative flex w-full flex-col items-center gap-3 rounded-2xl bg-background p-4 transition-all',
                    selected ? 'ring-2 ring-primary' : 'hover:-translate-y-0.5',
                  )}
                >
                  <div className="flex h-44 w-full items-center justify-center">
                    <FramePreview
                      frame={frame}
                      className={cn('max-h-full shadow-soft', frame.layout === 'grid' || frame.layout === 'polaroid' ? 'w-full max-w-36' : 'h-full')}
                    />
                  </div>
                  <span className="text-center">
                    <span className="block text-sm font-medium">{frame.name}</span>
                    <span className="block text-xs text-muted-foreground">{LAYOUTS[frame.layout].label}</span>
                  </span>
                  {selected && (
                    <span className="absolute right-2 top-2 flex size-6 items-center justify-center rounded-full bg-primary text-primary-foreground">
                      <Check className="size-3.5" aria-hidden="true" />
                    </span>
                  )}
                </button>
              </li>
            )
          })}
        </ul>
      </section>

      <aside className="flex flex-col gap-4 rounded-3xl bg-card p-6 shadow-soft lg:sticky lg:top-24 lg:self-start">
        <p className="text-xs font-semibold tracking-[0.25em] text-primary">TERPILIH</p>
        <div className="flex h-72 items-center justify-center rounded-2xl bg-background p-4">
          <FramePreview
            frame={current}
            className={cn('max-h-full shadow-lift', current.layout === 'grid' || current.layout === 'polaroid' ? 'w-full' : 'h-full')}
          />
        </div>
        <div>
          <h2 className="font-serif text-2xl">{current.name}</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {current.tagline} {LAYOUTS[current.layout].shots} pose.
          </p>
        </div>
        <button
          type="button"
          onClick={onNext}
          className="flex items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 font-medium text-primary-foreground shadow-soft transition-transform hover:-translate-y-0.5"
        >
          Lanjut ke Kamera
          <ArrowRight className="size-4" aria-hidden="true" />
        </button>
      </aside>
    </div>
  )
}
