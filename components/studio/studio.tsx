'use client'

import Link from 'next/link'
import { useState } from 'react'
import { ArrowLeft, Check } from 'lucide-react'
import { Logo } from '@/components/logo'
import { getFrame, LAYOUTS, type Frame } from '@/lib/frames'
import type { Decoration } from '@/lib/render-strip'
import { cn } from '@/lib/utils'
import { StepFrame } from './step-frame'
import { StepCamera } from './step-camera'
import { StepDecorate } from './step-decorate'
import { StepSave } from './step-save'

const STEPS = ['Frame', 'Foto', 'Dekorasi', 'Simpan']

function decoFromFrame(frame: Frame, prev?: Decoration): Decoration {
  return {
    bg: frame.bg,
    ink: frame.ink,
    pattern: frame.pattern,
    caption: prev?.caption ?? '',
    stickers: prev?.stickers ?? [],
    drawing: null,
  }
}

export function Studio({ initialFrameId }: { initialFrameId: string }) {
  const [step, setStep] = useState(0)
  const [frameId, setFrameId] = useState(initialFrameId)
  const frame = getFrame(frameId)
  const shots = LAYOUTS[frame.layout].shots
  const [photos, setPhotos] = useState<(string | null)[]>([null, null, null, null])
  const [deco, setDeco] = useState<Decoration>(() => decoFromFrame(frame))

  const activePhotos = photos.slice(0, shots)
  const allShot = activePhotos.every(Boolean)

  function chooseFrame(id: string) {
    if (id === frameId) return
    setFrameId(id)
    setDeco((d) => decoFromFrame(getFrame(id), d))
  }

  function retakeAll() {
    setPhotos([null, null, null, null])
    setStep(1)
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-30 bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 md:px-6">
          <Logo />
          <ol className="hidden items-center gap-1 rounded-full bg-card p-1 shadow-soft md:flex" aria-label="Langkah studio">
            {STEPS.map((label, i) => (
              <StepPill key={label} index={i} label={label} step={step} enabled={i <= 1 || allShot} onSelect={setStep} />
            ))}
          </ol>
          <Link href="/" className="flex items-center gap-1.5 rounded-full bg-card px-4 py-2 text-sm shadow-soft hover:bg-secondary">
            <ArrowLeft className="size-4" aria-hidden="true" />
            <span className="hidden sm:inline">Kembali</span>
            <span className="sr-only sm:hidden">Kembali ke beranda</span>
          </Link>
        </div>
        <ol className="flex justify-center gap-1 px-4 pb-3 md:hidden" aria-label="Langkah studio">
          {STEPS.map((label, i) => (
            <StepPill key={label} index={i} label={label} step={step} enabled={i <= 1 || allShot} onSelect={setStep} compact />
          ))}
        </ol>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-8 pt-2 md:px-6">
        {step === 0 && (
          <StepFrame
            frameId={frameId}
            onSelect={chooseFrame}
            onNext={() => setStep(1)}
          />
        )}
        {step === 1 && (
          <StepCamera
            shots={shots}
            photos={activePhotos}
            onChange={(next) => setPhotos((prev) => next.concat(prev.slice(next.length)))}
            onBack={() => setStep(0)}
            onNext={() => setStep(2)}
          />
        )}
        {step === 2 && (
          <StepDecorate
            frame={frame}
            photos={activePhotos}
            deco={deco}
            onChange={setDeco}
            onBack={() => setStep(1)}
            onNext={() => setStep(3)}
          />
        )}
        {step === 3 && (
          <StepSave frame={frame} photos={activePhotos as string[]} deco={deco} onBack={() => setStep(2)} onRetake={retakeAll} />
        )}
      </main>
    </div>
  )
}

function StepPill({
  index,
  label,
  step,
  enabled,
  onSelect,
  compact,
}: {
  index: number
  label: string
  step: number
  enabled: boolean
  onSelect: (i: number) => void
  compact?: boolean
}) {
  const active = index === step
  const done = index < step
  return (
    <li>
      <button
        type="button"
        disabled={!enabled}
        onClick={() => onSelect(index)}
        aria-current={active ? 'step' : undefined}
        className={cn(
          'flex items-center gap-2 rounded-full text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-40',
          compact ? 'px-3 py-1.5 text-xs' : 'px-4 py-1.5',
          active ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground',
          compact && !active && 'bg-card shadow-soft',
        )}
      >
        <span
          className={cn(
            'flex size-5 items-center justify-center rounded-full text-[11px] font-semibold',
            active ? 'bg-primary-foreground/20' : done ? 'bg-foreground text-background' : 'bg-secondary',
          )}
        >
          {done ? <Check className="size-3" aria-hidden="true" /> : index + 1}
        </span>
        {label}
      </button>
    </li>
  )
}
