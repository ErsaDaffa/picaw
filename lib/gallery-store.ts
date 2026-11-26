'use client'

import useSWR from 'swr'

export type GalleryPhoto = {
  id: string
  author: string
  frame: string
  image: string
  createdAt: string
  local?: boolean
}

const KEY = '/api/photos'
const LOCAL_KEY = 'picaw-gallery-local'
const LOCAL_LIMIT = 10

function readLocal(): GalleryPhoto[] {
  if (typeof window === 'undefined') return []
  try {
    return JSON.parse(window.localStorage.getItem(LOCAL_KEY) ?? '[]')
  } catch {
    return []
  }
}

function writeLocal(items: GalleryPhoto[]) {
  let list = items.slice(0, LOCAL_LIMIT)
  while (list.length) {
    try {
      window.localStorage.setItem(LOCAL_KEY, JSON.stringify(list))
      return
    } catch {
      list = list.slice(0, -1)
    }
  }
  window.localStorage.removeItem(LOCAL_KEY)
}

async function fetchGallery(): Promise<GalleryPhoto[]> {
  const local = readLocal()
  let server: GalleryPhoto[] = []
  try {
    const res = await fetch(KEY, { cache: 'no-store' })
    if (res.ok) server = (await res.json()).photos
  } catch {}
  const ids = new Set(server.map((p) => p.id))
  return [...server, ...local.filter((p) => !ids.has(p.id)).map((p) => ({ ...p, local: true }))].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt),
  )
}

export function useGallery() {
  const swr = useSWR(KEY, fetchGallery, { revalidateOnFocus: true })

  async function save(input: { author: string; email?: string; frame: string; image: string }) {
    const res = await fetch(KEY, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) throw new Error(data.error ?? 'Gagal menyimpan ke galeri.')
    const photo = data.photo as GalleryPhoto
    writeLocal([photo, ...readLocal().filter((p) => p.id !== photo.id)])
    await swr.mutate((current = []) => [photo, ...current.filter((p) => p.id !== photo.id)], { revalidate: false })
    return photo
  }

  async function remove(id: string) {
    writeLocal(readLocal().filter((p) => p.id !== id))
    await swr.mutate((current = []) => current.filter((p) => p.id !== id), { revalidate: false })
    await fetch(`${KEY}?id=${encodeURIComponent(id)}`, { method: 'DELETE' }).catch(() => {})
  }

  return { ...swr, save, remove }
}