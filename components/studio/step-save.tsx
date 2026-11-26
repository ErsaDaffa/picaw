'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Download, Film, Loader2, RotateCcw, UploadCloud } from 'lucide-react'
import { toast } from 'sonner'
import type { Frame } from '@/lib/frames'
import { canvasToBlob, downloadBlob, getGeometry, makeBoomerangGif, renderStrip, type Decoration } from '@/lib/render-strip'
import { useGallery } from '@/lib/use-gallery'

type Props = { frame: Frame; photos: string[]; deco: Decoration; onBack: () => void; onRetake: () => void }

export function StepSave({ frame, photos, deco, onBack, onRetake }: Props) {
  const router = useRouter()
  const { save } = useGallery()
  const geo = getGeometry(frame.layout)
  const [preview, setPreview] = useState<string | null>(null)
  const [gif, setGif] = useState<string | null>(null)
  const [author, setAuthor] = useState('')
  const [email, setEmail] = useState('')
  const [busy, setBusy] = useState<'png' | 'gif' | 'gallery' | null>(null)
  const stamp = () => new Date().toISOString().slice(0, 10)

  useEffect(() => {
    let cancelled = false
    renderStrip({ photos, layout: frame.layout, deco }).then((c) => !cancelled && setPreview(c.toDataURL('image/jpeg', 0.92)))
    return () => {
      cancelled = true
    }
  }, [photos, frame.layout, deco])

  useEffect(() => () => {
    if (gif) URL.revokeObjectURL(gif)
  }, [gif])

  async function downloadPng() {
    setBusy('png')
    try {
      const canvas = await renderStrip({ photos, layout: frame.layout, deco, scale: 3 })
      downloadBlob(await canvasToBlob(canvas), `picaw-${frame.id}-${stamp()}.png`)
      toast.success('PNG resolusi tinggi diunduh')
    } catch {
      toast.error('Gagal membuat PNG')
    } finally {
      setBusy(null)
    }
  }

  async function createGif() {
    setBusy('gif')
    try {
      const blob = await makeBoomerangGif(photos, deco)
      setGif(URL.createObjectURL(blob))
      downloadBlob(blob, `picaw-boomerang-${stamp()}.gif`)
      toast.success('Boomerang GIF siap!')
    } catch {
      toast.error('Gagal membuat GIF')
    } finally {
      setBusy(null)
    }
  }

  async function saveToGallery(e: React.FormEvent) {
    e.preventDefault()
    if (!author.trim()) return toast.error('Isi namamu dulu ya')
    setBusy('gallery')
    try {
      const canvas = await renderStrip({ photos, layout: frame.layout, deco, scale: 520 / geo.width })
      await save({
        author: author.trim(),
        email: email.trim() || undefined,
        frame: frame.name,
        image: canvas.toDataURL('image/jpeg', 0.85),
      })
      toast.success(email.trim() ? 'Tersimpan & dikirim ke Gmail!' : 'Tersimpan di Galeri Publik!', {
        action: { label: 'Lihat', onClick: () => router.push('/#gallery') },
      })
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Gagal menyimpan')
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(20rem,1fr)]">
      <section aria-label="Hasil akhir" className="flex items-center justify-center rounded-3xl bg-secondary/70 p-8 md:p-12">
        <div
          className="w-full -rotate-1 shadow-lift transition-transform duration-500 hover:rotate-0"
          style={{ aspectRatio: `${geo.width} / ${geo.height}`, maxWidth: `calc(520px * ${geo.width / geo.height})` }}
        >
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="Strip foto akhir" className="h-full w-full rounded-[2px]" />
          ) : (
            <div className="h-full w-full animate-pulse rounded-[2px]" style={{ backgroundColor: deco.bg }} />
          )}
        </div>
      </section>

      <section aria-label="Aksi" className="flex flex-col gap-4 rounded-3xl bg-card p-6 shadow-soft">
        <div>
          <p className="text-xs font-semibold tracking-[0.25em] text-primary">LANGKAH TERAKHIR</p>
          <h1 className="mt-2 font-serif text-3xl">
            Cetak <span className="italic">kenanganmu.</span>
          </h1>
        </div>

        <button
          type="button"
          onClick={downloadPng}
          disabled={busy !== null}
          className="flex items-center justify-center gap-2 rounded-full bg-primary px-5 py-3.5 font-medium text-primary-foreground shadow-soft transition-transform hover:-translate-y-0.5 disabled:opacity-60"
        >
          {busy === 'png' ? <Loader2 className="size-4 animate-spin" /> : <Download className="size-4" aria-hidden="true" />}
          Unduh PNG Resolusi Tinggi
        </button>
        <button
          type="button"
          onClick={createGif}
          disabled={busy !== null}
          className="flex items-center justify-center gap-2 rounded-full bg-foreground px-5 py-3.5 font-medium text-background transition-transform hover:-translate-y-0.5 disabled:opacity-60"
        >
          {busy === 'gif' ? <Loader2 className="size-4 animate-spin" /> : <Film className="size-4" aria-hidden="true" />}
          Buat Boomerang GIF
        </button>
        {gif && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={gif} alt="Preview boomerang GIF" className="mx-auto w-40 rounded-lg shadow-soft" />
        )}

        <form onSubmit={saveToGallery} className="flex flex-col gap-3 rounded-2xl bg-background p-4">
          <label htmlFor="author" className="text-sm font-medium">
            Simpan ke Galeri Publik
          </label>
          <input
            id="author"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            maxLength={40}
            placeholder="Nama kamu / gengmu"
            autoComplete="nickname"
            className="rounded-full bg-card px-4 py-3 text-sm shadow-soft outline-none focus:ring-2 focus:ring-primary"
          />
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            maxLength={100}
            placeholder="Email kamu (opsional, untuk kirim hasil foto)"
            autoComplete="email"
            className="rounded-full bg-card px-4 py-3 text-sm shadow-soft outline-none focus:ring-2 focus:ring-primary"
          />
          <button
            type="submit"
            disabled={busy !== null}
            className="flex items-center justify-center gap-2 rounded-full bg-card px-5 py-3 text-sm font-medium shadow-soft hover:bg-secondary disabled:opacity-60"
          >
            {busy === 'gallery' ? <Loader2 className="size-4 animate-spin" /> : <UploadCloud className="size-4" aria-hidden="true" />}
            {busy === 'gallery' ? 'Menyimpan…' : 'Simpan ke Galeri Publik'}
          </button>
        </form>

        <div className="mt-auto flex gap-2">
          <button type="button" onClick={onBack} className="flex items-center gap-2 rounded-full bg-secondary px-4 py-3 text-sm font-medium">
            <ArrowLeft className="size-4" aria-hidden="true" />
            Dekorasi
          </button>
          <button
            type="button"
            onClick={onRetake}
            className="flex flex-1 items-center justify-center gap-2 rounded-full bg-secondary px-4 py-3 text-sm font-medium hover:bg-accent"
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            Foto Ulang
          </button>
        </div>
      </section>
    </div>
  )
}