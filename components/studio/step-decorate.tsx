'use client'

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { ArrowLeft, ArrowRight, Brush, Eraser, Minus, Palette, Plus, RotateCw, Smile, Trash2, Type } from 'lucide-react'
import { PATTERNS, SWATCHES, patternCss, type Frame } from '@/lib/frames'
import { getGeometry, renderStrip, type Decoration, type PlacedSticker } from '@/lib/render-strip'
import { STICKERS, stickerSrc } from '@/lib/stickers'
import { cn } from '@/lib/utils'

type Tab = 'frame' | 'sticker' | 'text' | 'draw'
const TABS: { id: Tab; label: string; icon: typeof Palette }[] = [
  { id: 'frame', label: 'Frame', icon: Palette },
  { id: 'sticker', label: 'Stiker', icon: Smile },
  { id: 'text', label: 'Teks', icon: Type },
  { id: 'draw', label: 'Kuas', icon: Brush },
]
const BRUSH_COLORS = ['#231F1D', '#FFFFFF', '#C85A32', '#E0685A', '#F2B544', '#5F8F6B']

type Props = {
  frame: Frame
  photos: (string | null)[]
  deco: Decoration
  onChange: (updater: (d: Decoration) => Decoration) => void
  onBack: () => void
  onNext: () => void
}

export function StepDecorate({ frame, photos, deco, onChange, onBack, onNext }: Props) {
  const geo = getGeometry(frame.layout)
  const [tab, setTab] = useState<Tab>('frame')
  const [base, setBase] = useState<string | null>(null)
  const [selected, setSelected] = useState<string | null>(null)
  const [brush, setBrush] = useState({ color: '#231F1D', size: 6 })
  const boardRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const drag = useRef<{ id: string; pointer: number } | null>(null)
  const drawing = useRef<{ x: number; y: number } | null>(null)

  const photoKey = photos.join('|')
  useEffect(() => {
    let cancelled = false
    renderStrip({ photos, layout: frame.layout, deco, scale: 1, overlays: false }).then((c) => {
      if (!cancelled) setBase(c.toDataURL('image/jpeg', 0.9))
    })
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [photoKey, frame.layout, deco.bg, deco.ink, deco.pattern, deco.caption])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !deco.drawing) return
    const img = new Image()
    img.onload = () => canvas.getContext('2d')?.drawImage(img, 0, 0)
    img.src = deco.drawing
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function update(patch: Partial<Decoration>) {
    onChange((d) => ({ ...d, ...patch }))
  }

  function updateSticker(id: string, patch: Partial<PlacedSticker>) {
    onChange((d) => ({ ...d, stickers: d.stickers.map((s) => (s.id === id ? { ...s, ...patch } : s)) }))
  }

  function addSticker(kind: PlacedSticker['kind']) {
    const id = crypto.randomUUID()
    const sticker: PlacedSticker = {
      id,
      kind,
      x: 0.3 + Math.random() * 0.4,
      y: 0.2 + Math.random() * 0.5,
      size: frame.layout === 'grid' ? 0.14 : 0.22,
      rotation: Math.round(Math.random() * 30 - 15),
    }
    onChange((d) => ({ ...d, stickers: [...d.stickers, sticker] }))
    setSelected(id)
  }

  function relative(e: ReactPointerEvent) {
    const rect = boardRef.current!.getBoundingClientRect()
    return {
      x: Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width)),
      y: Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height)),
    }
  }

  function onDrawStart(e: ReactPointerEvent<HTMLCanvasElement>) {
    if (tab !== 'draw') return
    e.currentTarget.setPointerCapture(e.pointerId)
    const p = relative(e)
    drawing.current = { x: p.x * geo.width, y: p.y * geo.height }
    onDrawMove(e)
  }

  function onDrawMove(e: ReactPointerEvent<HTMLCanvasElement>) {
    const last = drawing.current
    const ctx = canvasRef.current?.getContext('2d')
    if (!last || !ctx) return
    const p = relative(e)
    const point = { x: p.x * geo.width, y: p.y * geo.height }
    ctx.strokeStyle = brush.color
    ctx.lineWidth = brush.size
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.beginPath()
    ctx.moveTo(last.x, last.y)
    ctx.lineTo(point.x + 0.01, point.y)
    ctx.stroke()
    drawing.current = point
  }

  function onDrawEnd() {
    if (!drawing.current) return
    drawing.current = null
    update({ drawing: canvasRef.current!.toDataURL('image/png') })
  }

  function clearDrawing() {
    canvasRef.current?.getContext('2d')?.clearRect(0, 0, geo.width, geo.height)
    update({ drawing: null })
  }

  const current = deco.stickers.find((s) => s.id === selected)

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(20rem,1fr)]">
      <section
        aria-label="Preview strip"
        className="flex items-center justify-center rounded-3xl bg-secondary/70 p-6 md:p-10"
        onPointerDown={(e) => e.target === e.currentTarget && setSelected(null)}
      >
        <div
          ref={boardRef}
          className="relative w-full touch-none select-none shadow-lift"
          style={{ aspectRatio: `${geo.width} / ${geo.height}`, maxWidth: `calc(520px * ${geo.width / geo.height})` }}
        >
          {base ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={base} alt="Preview strip foto" className="absolute inset-0 h-full w-full rounded-[2px]" draggable={false} />
          ) : (
            <div className="absolute inset-0 animate-pulse rounded-[2px]" style={{ backgroundColor: deco.bg, ...patternCss(deco.pattern, deco.ink) }} />
          )}

          <canvas
            ref={canvasRef}
            width={geo.width}
            height={geo.height}
            aria-label="Area coretan kuas"
            className={cn('absolute inset-0 h-full w-full', tab === 'draw' ? 'cursor-crosshair' : 'pointer-events-none')}
            onPointerDown={onDrawStart}
            onPointerMove={onDrawMove}
            onPointerUp={onDrawEnd}
            onPointerCancel={onDrawEnd}
          />

          {deco.stickers.map((s) => (
            <button
              key={s.id}
              type="button"
              aria-label={`Stiker ${s.kind}, geser untuk memindahkan`}
              className={cn(
                'absolute cursor-grab touch-none active:cursor-grabbing',
                tab === 'draw' && 'pointer-events-none',
                selected === s.id && 'rounded-lg outline-2 outline-offset-2 outline-dashed outline-primary',
              )}
              style={{
                left: `${s.x * 100}%`,
                top: `${s.y * 100}%`,
                width: `${s.size * 100}%`,
                aspectRatio: '1',
                transform: `translate(-50%, -50%) rotate(${s.rotation}deg)`,
              }}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId)
                drag.current = { id: s.id, pointer: e.pointerId }
                setSelected(s.id)
              }}
              onPointerMove={(e) => {
                if (drag.current?.id === s.id) updateSticker(s.id, relative(e))
              }}
              onPointerUp={() => (drag.current = null)}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={stickerSrc(s.kind)} alt="" className="pointer-events-none h-full w-full drop-shadow" draggable={false} />
            </button>
          ))}
        </div>
      </section>

      <section aria-label="Panel dekorasi" className="flex flex-col gap-5 rounded-3xl bg-card p-5 shadow-soft">
        <div role="tablist" aria-label="Alat dekorasi" className="grid grid-cols-4 gap-1 rounded-full bg-secondary p-1">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={cn(
                'flex items-center justify-center gap-1.5 rounded-full py-2 text-sm font-medium transition-colors',
                tab === t.id ? 'bg-card text-foreground shadow-soft' : 'text-muted-foreground hover:text-foreground',
              )}
            >
              <t.icon className="size-4" aria-hidden="true" />
              <span className="hidden sm:inline">{t.label}</span>
            </button>
          ))}
        </div>

        <div role="tabpanel" className="min-h-64 flex-1">
          {tab === 'frame' && (
            <div className="flex flex-col gap-6">
              <fieldset>
                <legend className="text-sm font-medium">Warna frame</legend>
                <div className="mt-3 flex flex-wrap gap-3">
                  {SWATCHES.map((s) => {
                    const active = s.bg === deco.bg
                    return (
                      <button
                        key={s.bg}
                        type="button"
                        onClick={() => update({ bg: s.bg, ink: s.ink })}
                        aria-pressed={active}
                        title={s.name}
                        className={cn(
                          'relative size-11 rounded-full shadow-soft transition-transform hover:scale-110',
                          active && 'ring-2 ring-primary ring-offset-2 ring-offset-card',
                        )}
                        style={{
                          backgroundColor: s.bg,
                          backgroundImage:
                            'radial-gradient(circle at 30% 25%, rgba(255,255,255,.85) 0 12%, rgba(255,255,255,.25) 28%, transparent 55%), radial-gradient(circle at 70% 80%, rgba(0,0,0,.18), transparent 60%)',
                        }}
                      >
                        <span className="sr-only">{s.name}</span>
                      </button>
                    )
                  })}
                </div>
              </fieldset>
              <fieldset>
                <legend className="text-sm font-medium">Motif</legend>
                <div className="mt-3 grid grid-cols-5 gap-2">
                  {PATTERNS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => update({ pattern: p.id })}
                      aria-pressed={deco.pattern === p.id}
                      className={cn(
                        'flex flex-col items-center gap-1.5 rounded-xl p-2 text-xs',
                        deco.pattern === p.id ? 'bg-accent text-foreground' : 'text-muted-foreground hover:bg-secondary',
                      )}
                    >
                      <span
                        className="size-10 rounded-full shadow-soft"
                        style={{ backgroundColor: deco.bg, ...patternCss(p.id, deco.ink) }}
                        aria-hidden="true"
                      />
                      {p.label}
                    </button>
                  ))}
                </div>
              </fieldset>
            </div>
          )}

          {tab === 'sticker' && (
            <div className="flex flex-col gap-5">
              <p className="text-sm text-muted-foreground">Klik stiker untuk menempel, lalu geser langsung di strip.</p>
              <div className="grid grid-cols-5 gap-2">
                {STICKERS.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => addSticker(s.id)}
                    className="aspect-square rounded-2xl bg-background p-2 transition-transform hover:-rotate-6 hover:scale-105"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={s.src} alt="" className="h-full w-full" />
                    <span className="sr-only">Tambah stiker {s.label}</span>
                  </button>
                ))}
              </div>
              {current ? (
                <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-background p-3">
                  <span className="mr-auto text-sm font-medium">Stiker terpilih</span>
                  <IconBtn label="Perkecil" onClick={() => updateSticker(current.id, { size: Math.max(0.06, current.size - 0.03) })}>
                    <Minus className="size-4" />
                  </IconBtn>
                  <IconBtn label="Perbesar" onClick={() => updateSticker(current.id, { size: Math.min(0.6, current.size + 0.03) })}>
                    <Plus className="size-4" />
                  </IconBtn>
                  <IconBtn label="Putar" onClick={() => updateSticker(current.id, { rotation: current.rotation + 15 })}>
                    <RotateCw className="size-4" />
                  </IconBtn>
                  <IconBtn
                    label="Hapus stiker"
                    danger
                    onClick={() => {
                      onChange((d) => ({ ...d, stickers: d.stickers.filter((s) => s.id !== current.id) }))
                      setSelected(null)
                    }}
                  >
                    <Trash2 className="size-4" />
                  </IconBtn>
                </div>
              ) : (
                deco.stickers.length > 0 && <p className="text-xs text-muted-foreground">Ketuk stiker di strip untuk mengubah ukuran atau memutarnya.</p>
              )}
            </div>
          )}

          {tab === 'text' && (
            <div className="flex flex-col gap-3">
              <label htmlFor="caption" className="text-sm font-medium">
                Caption strip
              </label>
              <input
                id="caption"
                value={deco.caption}
                maxLength={28}
                onChange={(e) => update({ caption: e.target.value })}
                placeholder="mis. besties forever"
                className="rounded-2xl bg-background px-4 py-3 font-serif text-lg italic outline-none focus:ring-2 focus:ring-primary"
              />
              <p className="text-xs text-muted-foreground">{deco.caption.length}/28 karakter • tampil di bagian bawah strip.</p>
              <div className="flex flex-wrap gap-2">
                {['besties ♡', 'sunday mood', 'kita & kopi', 'happy birthday!'].map((c) => (
                  <button key={c} type="button" onClick={() => update({ caption: c })} className="rounded-full bg-secondary px-3 py-1.5 text-xs hover:bg-accent">
                    {c}
                  </button>
                ))}
              </div>
            </div>
          )}

          {tab === 'draw' && (
            <div className="flex flex-col gap-5">
              <p className="text-sm text-muted-foreground">Tulis tanda tangan atau coret bebas langsung di atas strip.</p>
              <fieldset>
                <legend className="text-sm font-medium">Warna kuas</legend>
                <div className="mt-3 flex gap-3">
                  {BRUSH_COLORS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setBrush((b) => ({ ...b, color: c }))}
                      aria-pressed={brush.color === c}
                      className={cn('size-9 rounded-full shadow-soft', brush.color === c && 'ring-2 ring-primary ring-offset-2 ring-offset-card')}
                      style={{ backgroundColor: c }}
                    >
                      <span className="sr-only">Warna {c}</span>
                    </button>
                  ))}
                </div>
              </fieldset>
              <label className="flex flex-col gap-2 text-sm font-medium">
                Ketebalan: {brush.size}px
                <input
                  type="range"
                  min={2}
                  max={24}
                  value={brush.size}
                  onChange={(e) => setBrush((b) => ({ ...b, size: Number(e.target.value) }))}
                  className="accent-primary"
                />
              </label>
              <button
                type="button"
                onClick={clearDrawing}
                className="flex w-max items-center gap-2 rounded-full bg-secondary px-4 py-2 text-sm hover:bg-accent"
              >
                <Eraser className="size-4" aria-hidden="true" />
                Hapus coretan
              </button>
            </div>
          )}
        </div>

        <div className="flex gap-2">
          <button type="button" onClick={onBack} className="flex items-center gap-2 rounded-full bg-secondary px-4 py-3 text-sm font-medium">
            <ArrowLeft className="size-4" aria-hidden="true" />
            Foto
          </button>
          <button
            type="button"
            onClick={onNext}
            className="flex flex-1 items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-medium text-primary-foreground shadow-soft"
          >
            Lanjut ke Simpan
            <ArrowRight className="size-4" aria-hidden="true" />
          </button>
        </div>
      </section>
    </div>
  )
}

function IconBtn({ label, onClick, children, danger }: { label: string; onClick: () => void; children: React.ReactNode; danger?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn('flex size-9 items-center justify-center rounded-full bg-card shadow-soft', danger ? 'text-destructive' : 'hover:bg-secondary')}
    >
      {children}
      <span className="sr-only">{label}</span>
    </button>
  )
}
