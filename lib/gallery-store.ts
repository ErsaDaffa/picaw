export type GalleryPhoto = {
  id: string
  author: string
  frame: string
  image: string
  createdAt: string
}

const MAX_ITEMS = 60

const SEED: GalleryPhoto[] = [
  { id: 'seed-1', author: 'Nadia & Raka', frame: 'Classic Film', image: '/gallery/seed-1.png', createdAt: '2026-11-10T09:12:00.000Z' },
  { id: 'seed-2', author: 'Geng Kopi Sore', frame: 'Warm Nostalgia', image: '/gallery/seed-2.png', createdAt: '2026-11-08T15:40:00.000Z' },
  { id: 'seed-3', author: 'Laras', frame: 'Pastel Pop', image: '/gallery/seed-3.png', createdAt: '2026-11-05T11:05:00.000Z' },
]

const globalStore = globalThis as unknown as { __picawGallery?: GalleryPhoto[] }

function store() {
  if (!globalStore.__picawGallery) globalStore.__picawGallery = [...SEED]
  return globalStore.__picawGallery
}

export function listPhotos() {
  return [...store()].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export function addPhoto(photo: GalleryPhoto) {
  const items = store()
  items.unshift(photo)
  if (items.length > MAX_ITEMS) items.length = MAX_ITEMS
  return photo
}

export function removePhoto(id: string) {
  const items = store()
  const index = items.findIndex((p) => p.id === id)
  if (index === -1) return false
  items.splice(index, 1)
  return true
}
