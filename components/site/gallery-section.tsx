'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { Eye, ImageOff, Loader2, Trash2, X } from 'lucide-react'
import { toast } from 'sonner'
import { useGallery, type GalleryPhoto } from '@/lib/use-gallery'

const dateFmt = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })

function Lightbox({ photo, onClose }: { photo: GalleryPhoto | null; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (photo && !dialog.open) dialog.showModal()
    if (!photo && dialog.open) dialog.close()
  }, [photo])

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="m-auto max-h-[92dvh] max-w-[92vw] bg-transparent p-0 backdrop:bg-foreground/70 backdrop:backdrop-blur-sm"
    >
      {photo && (
        <figure className="flex flex-col items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photo.image} alt={`Strip foto oleh ${photo.author}`} className="max-h-[80dvh] w-auto rounded-sm shadow-lift" />
          <figcaption className="rounded-full bg-card px-4 py-1.5 text-sm">
            {photo.author} • {photo.frame}
          </figcaption>
          <button
            type="button"
            onClick={onClose}
            className="absolute right-2 top-2 flex size-9 items-center justify-center rounded-full bg-card shadow-soft"
          >
            <X className="size-4" aria-hidden="true" />
            <span className="sr-only">Tutup</span>
          </button>
        </figure>
      )}
    </dialog>
  )
}

export function GallerySection() {
  const { data, isLoading, remove } = useGallery()
  const [viewing, setViewing] = useState<GalleryPhoto | null>(null)
  const [deleting, setDeleting] = useState<string | null>(null)

  async function handleDelete(photo: GalleryPhoto) {
    if (!window.confirm(`Hapus strip milik ${photo.author}?`)) return
    setDeleting(photo.id)
    await remove(photo.id)
    setDeleting(null)
    toast.success('Foto dihapus dari galeri')
  }

  return (
    <section id="gallery" className="py-20">
      <div className="mx-auto max-w-6xl px-4 md:px-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-semibold tracking-[0.25em] text-primary">COMMUNITY GALLERY</p>
            <h2 className="mt-3 font-serif text-4xl tracking-tight text-balance md:text-5xl">
              Momen terbaru <span className="italic">dari booth.</span>
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
            Setiap strip yang disimpan dari studio dikirim ke backend API kami dan langsung tampil di sini.
          </p>
        </div>

        {isLoading ? (
          <div className="mt-12 columns-2 gap-5 md:columns-3 lg:columns-4" aria-busy="true">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="mb-5 h-80 animate-pulse rounded-2xl bg-secondary" />
            ))}
          </div>
        ) : !data?.length ? (
          <div className="mt-12 flex flex-col items-center gap-3 rounded-3xl bg-card py-16 text-center shadow-soft">
            <ImageOff className="size-8 text-muted-foreground" aria-hidden="true" />
            <p className="font-serif text-2xl">Galeri masih kosong</p>
            <Link href="/studio" className="rounded-full bg-primary px-5 py-2 text-sm text-primary-foreground">
              Jadilah yang pertama
            </Link>
          </div>
        ) : (
          <ul className="mt-12 columns-2 gap-5 md:columns-3 lg:columns-4">
            {data.map((photo) => (
              <li key={photo.id} className="mb-5 break-inside-avoid rounded-2xl bg-card p-3 shadow-soft">
                <button
                  type="button"
                  onClick={() => setViewing(photo)}
                  className="block w-full overflow-hidden rounded-lg bg-background"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={photo.image} alt={`Strip foto oleh ${photo.author}`} loading="lazy" className="w-full transition-transform duration-500 hover:scale-[1.03]" />
                </button>
                <div className="mt-3 flex items-center justify-between gap-2 px-1">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{photo.author}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {photo.frame} • {dateFmt.format(new Date(photo.createdAt))}
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <button
                      type="button"
                      onClick={() => setViewing(photo)}
                      className="flex size-8 items-center justify-center rounded-full bg-secondary hover:bg-accent"
                    >
                      <Eye className="size-4" aria-hidden="true" />
                      <span className="sr-only">Lihat strip {photo.author}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(photo)}
                      disabled={deleting === photo.id}
                      className="flex size-8 items-center justify-center rounded-full bg-secondary text-destructive hover:bg-destructive hover:text-primary-foreground disabled:opacity-50"
                    >
                      {deleting === photo.id ? <Loader2 className="size-4 animate-spin" /> : <Trash2 className="size-4" aria-hidden="true" />}
                      <span className="sr-only">Hapus strip {photo.author}</span>
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
      <Lightbox photo={viewing} onClose={() => setViewing(null)} />
    </section>
  )
}
