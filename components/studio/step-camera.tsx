'use client'

import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, CameraOff, FlipHorizontal2, ImagePlus, Loader2, RotateCcw } from 'lucide-react'
import { FILTERS, type FilterId } from '@/lib/frames'
import { drawCover } from '@/lib/render-strip'
import { cn } from '@/lib/utils'

const TIMERS = [0, 3, 5, 10]
const SAMPLE_POSES = ['/poses/pose-1.png', '/poses/pose-2.png', '/poses/pose-3.png', '/poses/pose-4.png']

type Props = {
  shots: number
  photos: (string | null)[]
  onChange: (photos: (string | null)[]) => void
  onBack: () => void
  onNext: () => void
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

export function StepCamera({ shots, photos, onChange, onBack, onNext }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const [mirror, setMirror] = useState(true)
  const [filter, setFilter] = useState<FilterId>('normal')
  const [timer, setTimer] = useState(3)
  const [countdown, setCountdown] = useState<number | null>(null)
  const [flash, setFlash] = useState(false)
  const busy = countdown !== null

  const filterCss = FILTERS.find((f) => f.id === filter)!.css
  const nextSlot = photos.findIndex((p) => !p)
  const done = nextSlot === -1

  useEffect(() => {
    let stream: MediaStream | null = null
    let cancelled = false
    if (!navigator.mediaDevices?.getUserMedia) {
      setStatus('error')
      return
    }
    navigator.mediaDevices
      .getUserMedia({ video: { width: { ideal: 1280 }, height: { ideal: 960 }, facingMode: 'user' }, audio: false })
      .then((s) => {
        if (cancelled) return s.getTracks().forEach((t) => t.stop())
        stream = s
        if (videoRef.current) {
          videoRef.current.srcObject = s
          videoRef.current.play().catch(() => {})
        }
        setStatus('ready')
      })
      .catch(() => !cancelled && setStatus('error'))
    return () => {
      cancelled = true
      stream?.getTracks().forEach((t) => t.stop())
    }
  }, [])

  function snap() {
    const video = videoRef.current
    if (!video || !video.videoWidth) return null
    const canvas = document.createElement('canvas')
    canvas.width = 1200
    canvas.height = 900
    const ctx = canvas.getContext('2d')!
    ctx.filter = filterCss
    if (mirror) {
      ctx.translate(canvas.width, 0)
      ctx.scale(-1, 1)
    }
    drawCover(ctx, video as unknown as HTMLImageElement, { x: 0, y: 0, w: canvas.width, h: canvas.height })
    return canvas.toDataURL('image/jpeg', 0.92)
  }

  async function shoot() {
    if (busy || done || status !== 'ready') return
    const slot = nextSlot
    for (let t = timer; t > 0; t--) {
      setCountdown(t)
      await sleep(1000)
    }
    setCountdown(0)
    const url = snap()
    setFlash(true)
    setTimeout(() => setFlash(false), 180)
    setCountdown(null)
    if (url) {
      const next = [...photos]
      next[slot] = url
      onChange(next)
    }
  }

  function retake(i: number) {
    const next = [...photos]
    next[i] = null
    onChange(next)
  }

  function useSamples() {
    onChange(photos.map((p, i) => p ?? SAMPLE_POSES[i % SAMPLE_POSES.length]))
  }

  return (
    <div className="grid gap-5 lg:h-[calc(100dvh-5.5rem)] lg:grid-cols-[minmax(0,1.5fr)_minmax(18rem,1fr)]">
      <section aria-label="Kamera live" className="flex min-h-0 flex-col gap-4 rounded-3xl bg-card p-4 shadow-soft">
        <div className="flex min-h-0 flex-1 items-center justify-center">
          <div className="relative aspect-[4/3] w-full max-w-[calc((100dvh-15rem)*4/3)] overflow-hidden rounded-2xl bg-foreground">
            <video
              ref={videoRef}
              playsInline
              muted
              className="h-full w-full object-cover"
              style={{ filter: filterCss, transform: mirror ? 'scaleX(-1)' : undefined }}
            />

            {status === 'loading' && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-background">
                <Loader2 className="size-6 animate-spin" aria-hidden="true" />
                <p className="text-sm">Menyalakan kamera…</p>
              </div>
            )}
            {status === 'error' && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center text-background">
                <CameraOff className="size-8" aria-hidden="true" />
                <p className="max-w-xs text-sm text-background/80">
                  Kamera tidak bisa diakses. Izinkan akses kamera di browser, atau coba dengan foto contoh.
                </p>
                <button
                  type="button"
                  onClick={useSamples}
                  className="flex items-center gap-2 rounded-full bg-background px-4 py-2 text-sm text-foreground"
                >
                  <ImagePlus className="size-4" aria-hidden="true" />
                  Gunakan foto contoh
                </button>
              </div>
            )}

            {countdown !== null && countdown > 0 && (
              <div className="absolute inset-0 flex items-center justify-center bg-foreground/20" aria-live="assertive">
                <span key={countdown} className="animate-in zoom-in-50 fade-in font-serif text-9xl italic text-background drop-shadow-lg">
                  {countdown}
                </span>
              </div>
            )}
            <div className={cn('pointer-events-none absolute inset-0 bg-white transition-opacity duration-200', flash ? 'opacity-90' : 'opacity-0')} />

            <button
              type="button"
              onClick={() => setMirror((m) => !m)}
              aria-pressed={mirror}
              className="absolute right-3 top-3 flex size-10 items-center justify-center rounded-full bg-background/25 text-background backdrop-blur-md hover:bg-background/40"
            >
              <FlipHorizontal2 className="size-4" aria-hidden="true" />
              <span className="sr-only">Mirror kamera</span>
            </button>
            <span className="absolute left-3 top-3 rounded-full bg-background/25 px-3 py-1 text-xs font-medium text-background backdrop-blur-md">
              {done ? 'Selesai' : `Pose ${nextSlot + 1} / ${shots}`}
            </span>

            <div
              role="radiogroup"
              aria-label="Filter"
              className="absolute inset-x-0 bottom-3 mx-auto flex w-max max-w-[calc(100%-1.5rem)] gap-1 overflow-x-auto rounded-full border border-white/20 bg-white/20 p-1 backdrop-blur-md"
            >
              {FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  role="radio"
                  aria-checked={filter === f.id}
                  onClick={() => setFilter(f.id)}
                  className={cn(
                    'shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition-colors',
                    filter === f.id ? 'bg-white text-foreground' : 'text-white hover:bg-white/20',
                  )}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
          <div role="radiogroup" aria-label="Timer" className="flex w-max gap-0.5 rounded-full bg-secondary p-1">
            {TIMERS.map((t) => (
              <button
                key={t}
                type="button"
                role="radio"
                aria-checked={timer === t}
                onClick={() => setTimer(t)}
                className={cn(
                  'rounded-full px-2.5 py-1 text-xs font-medium sm:px-3',
                  timer === t ? 'bg-card text-foreground shadow-soft' : 'text-muted-foreground',
                )}
              >
                {t === 0 ? 'Off' : `${t}s`}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={shoot}
            disabled={busy || done || status !== 'ready'}
            className="group flex size-18 items-center justify-center rounded-full border-4 border-primary/30 bg-card p-1 transition-transform active:scale-95 disabled:opacity-40"
          >
            <span className="size-full rounded-full bg-primary shadow-lift transition-transform group-hover:scale-95" />
            <span className="sr-only">Ambil foto</span>
          </button>
          <p className="justify-self-end text-right text-xs text-muted-foreground">
            {busy ? 'Siap-siap…' : done ? 'Semua pose terisi' : 'Tekan untuk jepret'}
          </p>
        </div>
      </section>

      <aside className="flex min-h-0 flex-col gap-4 rounded-3xl bg-card p-5 shadow-soft">
        <div className="flex items-baseline justify-between">
          <h2 className="font-serif text-2xl">Hasil jepretan</h2>
          <span className="text-sm text-muted-foreground">
            {photos.filter(Boolean).length}/{shots}
          </span>
        </div>
        <ul className={cn('grid min-h-0 flex-1 content-start gap-3 overflow-y-auto', shots === 1 ? 'grid-cols-1' : 'grid-cols-2')}>
          {photos.map((photo, i) => (
            <li
              key={i}
              className={cn(
                'relative aspect-[4/3] overflow-hidden rounded-xl bg-background',
                i === nextSlot && 'ring-2 ring-primary ring-offset-2 ring-offset-card',
              )}
            >
              {photo ? (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={photo} alt={`Pose ${i + 1}`} className="h-full w-full object-cover" />
                  <button
                    type="button"
                    onClick={() => retake(i)}
                    disabled={busy}
                    className="absolute bottom-2 right-2 flex items-center gap-1 rounded-full bg-card/90 px-2.5 py-1 text-xs font-medium shadow-soft backdrop-blur hover:bg-card"
                  >
                    <RotateCcw className="size-3" aria-hidden="true" />
                    Retake
                  </button>
                </>
              ) : (
                <span className="flex h-full items-center justify-center font-serif text-3xl italic text-muted-foreground/40">
                  {i + 1}
                </span>
              )}
            </li>
          ))}
        </ul>
        <div className="flex gap-2">
          <button type="button" onClick={onBack} className="flex items-center gap-2 rounded-full bg-secondary px-4 py-3 text-sm font-medium">
            <ArrowLeft className="size-4" aria-hidden="true" />
            <span className="sr-only sm:not-sr-only">Frame</span>
          </button>
          <button
            type="button"
            onClick={onNext}
            disabled={!done}
            className="flex flex-1 items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-medium text-primary-foreground shadow-soft disabled:opacity-40"
          >
            Lanjut ke Dekorasi
            <ArrowRight className="size-4" aria-hidden="true" />
          </button>
        </div>
      </aside>
    </div>
  )
}
