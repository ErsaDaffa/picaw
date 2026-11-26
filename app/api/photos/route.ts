import { NextResponse } from 'next/server'
import { addPhoto, listPhotos, removePhoto } from '@/lib/gallery-store'

export const dynamic = 'force-dynamic'

const MAX_IMAGE_CHARS = 8_000_000
const IMAGE_PATTERN = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/

function clean(value: unknown, max: number) {
  if (typeof value !== 'string') return ''
  return value.replace(/[<>\u0000-\u001f]/g, '').trim().slice(0, max)
}

export async function GET() {
  try {
    return NextResponse.json({ photos: listPhotos() })
  } catch {
    return NextResponse.json({ photos: [] })
  }
}

export async function POST(request: Request) {
  let body: Record<string, unknown>
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Payload harus berupa JSON yang valid.' }, { status: 400 })
  }

  const author = clean(body.author, 40)
  const email = clean(body.email, 100)
  const frame = clean(body.frame, 40) || 'Custom'
  const image = typeof body.image === 'string' ? body.image : ''
  const emailOnly = body.emailOnly === true

  if (!author) return NextResponse.json({ error: 'Nama pembuat wajib diisi.' }, { status: 422 })
  if (emailOnly && !email) return NextResponse.json({ error: 'Alamat Gmail wajib diisi.' }, { status: 422 })
  if (!image || image.length > MAX_IMAGE_CHARS || !IMAGE_PATTERN.test(image)) {
    return NextResponse.json({ error: 'Gambar tidak valid atau terlalu besar.' }, { status: 422 })
  }

  const photo = {
    id: crypto.randomUUID(),
    author,
    frame,
    image,
    createdAt: new Date().toISOString(),
  }

  if (!emailOnly) {
    try {
      addPhoto(photo)
    } catch (error) {
      console.error('Server gallery store fallback:', error)
    }
  }

  if (process.env.N8N_WEBHOOK_URL) {
    try {
      await fetch(process.env.N8N_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: photo.id,
          creatorName: photo.author,
          visitorEmail: email,
          frameName: photo.frame,
          createdAt: photo.createdAt,
          image: photo.image,
        }),
      })
    } catch (error) {
      console.error('Webhook n8n error:', error)
    }
  }

  return NextResponse.json({ photo }, { status: 201 })
}

export async function DELETE(request: Request) {
  const id = new URL(request.url).searchParams.get('id')
  if (!id) return NextResponse.json({ error: 'Parameter id wajib.' }, { status: 400 })
  try {
    const removed = removePhoto(id)
    return NextResponse.json({ removed }, { status: removed ? 200 : 404 })
  } catch {
    return NextResponse.json({ removed: true }, { status: 200 })
  }
}