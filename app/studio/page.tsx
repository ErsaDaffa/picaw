import type { Metadata } from 'next'
import { Studio } from '@/components/studio/studio'
import { getFrame } from '@/lib/frames'

export const metadata: Metadata = {
  title: 'Studio — PiCaw Studio',
  description: 'Jepret, hias, dan simpan strip photobooth-mu di PiCaw Studio.',
}

export default async function StudioPage({ searchParams }: { searchParams: Promise<{ frame?: string }> }) {
  const { frame } = await searchParams
  return <Studio initialFrameId={getFrame(frame).id} />
}
