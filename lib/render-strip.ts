import type { LayoutKind, PatternKind } from './frames'
import { stickerSrc, type StickerKind } from './stickers'

export type PlacedSticker = {
  id: string
  kind: StickerKind
  x: number
  y: number
  size: number
  rotation: number
}

export type Decoration = {
  bg: string
  ink: string
  pattern: PatternKind
  caption: string
  stickers: PlacedSticker[]
  drawing: string | null
}

type Rect = { x: number; y: number; w: number; h: number }

export type Geometry = { width: number; height: number; slots: Rect[]; footer: Rect }

export function getGeometry(kind: LayoutKind): Geometry {
  if (kind === 'grid') {
    const width = 1000
    const pad = 40
    const gap = 24
    const w = (width - pad * 2 - gap) / 2
    const h = (w * 3) / 4
    const slots: Rect[] = [0, 1, 2, 3].map((i) => ({
      x: pad + (i % 2) * (w + gap),
      y: pad + Math.floor(i / 2) * (h + gap),
      w,
      h,
    }))
    const footerY = pad + h * 2 + gap
    return { width, height: footerY + 150, slots, footer: { x: 0, y: footerY, w: width, h: 150 } }
  }
  if (kind === 'polaroid') {
    const width = 800
    const pad = 50
    const size = width - pad * 2
    return {
      width,
      height: pad + size + 210,
      slots: [{ x: pad, y: pad, w: size, h: size }],
      footer: { x: 0, y: pad + size, w: width, h: 210 },
    }
  }
  const count = kind === 'strip3' ? 3 : 4
  const width = 600
  const pad = 36
  const gap = 20
  const w = width - pad * 2
  const h = (w * 3) / 4
  const slots: Rect[] = Array.from({ length: count }, (_, i) => ({ x: pad, y: pad + i * (h + gap), w, h }))
  const footerY = pad + count * h + (count - 1) * gap
  return { width, height: footerY + 150, slots, footer: { x: 0, y: footerY, w: width, h: 150 } }
}

const imageCache = new Map<string, Promise<HTMLImageElement>>()

export function loadImage(src: string) {
  let p = imageCache.get(src)
  if (!p) {
    p = new Promise((resolve, reject) => {
      const img = new Image()
      img.crossOrigin = 'anonymous'
      img.onload = () => resolve(img)
      img.onerror = reject
      img.src = src
    })
    if (imageCache.size > 60) imageCache.clear()
    imageCache.set(src, p)
  }
  return p
}

function fontVar(name: string, fallback: string) {
  if (typeof document === 'undefined') return fallback
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim()
  return v ? `${v}, ${fallback}` : fallback
}

function roundRect(ctx: CanvasRenderingContext2D, r: Rect, radius: number) {
  ctx.beginPath()
  ctx.roundRect(r.x, r.y, r.w, r.h, radius)
}

export function drawCover(ctx: CanvasRenderingContext2D, img: CanvasImageSource & { width: number; height: number }, r: Rect) {
  const iw = (img as HTMLVideoElement).videoWidth || img.width
  const ih = (img as HTMLVideoElement).videoHeight || img.height
  const scale = Math.max(r.w / iw, r.h / ih)
  const sw = r.w / scale
  const sh = r.h / scale
  ctx.drawImage(img, (iw - sw) / 2, (ih - sh) / 2, sw, sh, r.x, r.y, r.w, r.h)
}

function seeded(seed: number) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return s / 2147483647
  }
}

function drawPattern(ctx: CanvasRenderingContext2D, pattern: PatternKind, ink: string, w: number, h: number) {
  if (pattern === 'none') return
  ctx.save()
  ctx.fillStyle = ink
  if (pattern === 'dots') {
    ctx.globalAlpha = 0.14
    for (let y = 12; y < h; y += 24) for (let x = 12; x < w; x += 24) {
      ctx.beginPath()
      ctx.arc(x, y, 3, 0, Math.PI * 2)
      ctx.fill()
    }
  } else if (pattern === 'stripes') {
    ctx.globalAlpha = 0.13
    for (let x = 0; x < w; x += 40) ctx.fillRect(x, 0, 20, h)
  } else if (pattern === 'checker') {
    ctx.globalAlpha = 0.1
    const s = 32
    for (let y = 0; y < h; y += s) for (let x = 0; x < w; x += s) {
      if ((x / s + y / s) % 2 === 0) ctx.fillRect(x, y, s, s)
    }
  } else if (pattern === 'grain') {
    const rand = seeded(42)
    ctx.globalAlpha = 0.16
    for (let i = 0; i < (w * h) / 90; i++) ctx.fillRect(rand() * w, rand() * h, 1.6, 1.6)
  }
  ctx.restore()
}

export type RenderOptions = {
  photos: (string | null)[]
  layout: LayoutKind
  deco: Decoration
  scale?: number
  overlays?: boolean
}

export async function renderStrip({ photos, layout, deco, scale = 1, overlays = true }: RenderOptions) {
  const geo = getGeometry(layout)
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(geo.width * scale)
  canvas.height = Math.round(geo.height * scale)
  const ctx = canvas.getContext('2d')!
  ctx.scale(scale, scale)
  ctx.imageSmoothingQuality = 'high'

  if (typeof document !== 'undefined' && document.fonts) await document.fonts.ready

  ctx.fillStyle = deco.bg
  ctx.fillRect(0, 0, geo.width, geo.height)
  drawPattern(ctx, deco.pattern, deco.ink, geo.width, geo.height)

  const images = await Promise.all(photos.map((p) => (p ? loadImage(p).catch(() => null) : null)))

  geo.slots.forEach((slot, i) => {
    ctx.save()
    roundRect(ctx, slot, 6)
    ctx.clip()
    const img = images[i]
    if (img) drawCover(ctx, img, slot)
    else {
      ctx.fillStyle = deco.ink
      ctx.globalAlpha = 0.12
      ctx.fillRect(slot.x, slot.y, slot.w, slot.h)
    }
    ctx.restore()
  })

  const serif = fontVar('--font-fraunces', 'Georgia, serif')
  const sans = fontVar('--font-dm-sans', 'Arial, sans-serif')
  const f = geo.footer
  const big = layout === 'grid' || layout === 'polaroid'
  ctx.fillStyle = deco.ink
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  const caption = deco.caption.trim()
  if (caption) {
    ctx.font = `italic 500 ${big ? 52 : 40}px ${serif}`
    ctx.fillText(caption, f.x + f.w / 2, f.y + f.h * 0.42, f.w - 60)
  }
  ctx.globalAlpha = 0.7
  ctx.font = `600 ${big ? 18 : 15}px ${sans}`
  ctx.letterSpacing = '3px'
  ctx.fillText('PICAW STUDIO • 2026', f.x + f.w / 2, caption ? f.y + f.h * 0.76 : f.y + f.h * 0.5)
  ctx.letterSpacing = '0px'
  ctx.globalAlpha = 1

  if (overlays) {
    if (deco.drawing) {
      const d = await loadImage(deco.drawing).catch(() => null)
      if (d) ctx.drawImage(d, 0, 0, geo.width, geo.height)
    }
    for (const s of deco.stickers) {
      const img = await loadImage(stickerSrc(s.kind)).catch(() => null)
      if (!img) continue
      const size = s.size * geo.width
      ctx.save()
      ctx.translate(s.x * geo.width, s.y * geo.height)
      ctx.rotate((s.rotation * Math.PI) / 180)
      ctx.drawImage(img, -size / 2, -size / 2, size, size)
      ctx.restore()
    }
  }
  return canvas
}

export function canvasToBlob(canvas: HTMLCanvasElement, type = 'image/png', quality?: number) {
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Gagal membuat gambar'))), type, quality),
  )
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1500)
}

export async function makeBoomerangGif(photos: string[], deco: Decoration) {
  const { GIFEncoder, quantize, applyPalette } = await import('gifenc')
  const W = 480
  const H = 420
  const photoRect = { x: 20, y: 20, w: 440, h: 330 }
  const imgs = (await Promise.all(photos.map((p) => loadImage(p).catch(() => null)))).filter(Boolean) as HTMLImageElement[]
  if (!imgs.length) throw new Error('Belum ada foto')

  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!
  const sans = fontVar('--font-dm-sans', 'Arial, sans-serif')

  type Shot = { img: HTMLImageElement; zoom: number }
  let seq: Shot[]
  if (imgs.length === 1) {
    const zooms = [1, 1.02, 1.04, 1.06, 1.08]
    seq = [...zooms, ...zooms.slice(1, -1).reverse()].map((zoom) => ({ img: imgs[0], zoom }))
  } else {
    const order = [...imgs.keys(), ...[...imgs.keys()].slice(1, -1).reverse()]
    seq = order.map((i) => ({ img: imgs[i], zoom: 1 }))
  }

  const gif = GIFEncoder()
  for (const shot of seq) {
    ctx.fillStyle = deco.bg
    ctx.fillRect(0, 0, W, H)
    ctx.save()
    ctx.beginPath()
    ctx.roundRect(photoRect.x, photoRect.y, photoRect.w, photoRect.h, 6)
    ctx.clip()
    const zw = photoRect.w * shot.zoom
    const zh = photoRect.h * shot.zoom
    drawCover(ctx, shot.img, {
      x: photoRect.x - (zw - photoRect.w) / 2,
      y: photoRect.y - (zh - photoRect.h) / 2,
      w: zw,
      h: zh,
    })
    ctx.restore()
    ctx.fillStyle = deco.ink
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = `600 14px ${sans}`
    ctx.fillText(deco.caption.trim() || 'PICAW STUDIO • 2026', W / 2, 386)
    const { data } = ctx.getImageData(0, 0, W, H)
    const palette = quantize(data, 256)
    gif.writeFrame(applyPalette(data, palette), W, H, { palette, delay: imgs.length === 1 ? 90 : 260 })
  }
  gif.finish()
  return new Blob([gif.bytes() as BlobPart], { type: 'image/gif' })
}
