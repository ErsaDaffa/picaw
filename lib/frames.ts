import type { CSSProperties } from 'react'

export type LayoutKind = 'strip4' | 'strip3' | 'grid' | 'polaroid'
export type PatternKind = 'none' | 'dots' | 'stripes' | 'checker' | 'grain'

export const LAYOUTS: Record<LayoutKind, { label: string; shots: number }> = {
  strip4: { label: 'Strip 4', shots: 4 },
  strip3: { label: 'Strip 3', shots: 3 },
  grid: { label: 'Grid 2x2', shots: 4 },
  polaroid: { label: 'Polaroid', shots: 1 },
}

export type Frame = {
  id: string
  name: string
  tagline: string
  layout: LayoutKind
  bg: string
  ink: string
  pattern: PatternKind
  previews: string[]
}

export const FRAMES: Frame[] = [
  {
    id: 'classic-film',
    name: 'Classic Film',
    tagline: 'Putih bersih ala booth stasiun kereta 70-an.',
    layout: 'strip4',
    bg: '#FFFFFF',
    ink: '#231F1D',
    pattern: 'none',
    previews: [
      'linear-gradient(160deg,#d9d4cc,#8f877d)',
      'linear-gradient(160deg,#c8c1b6,#6e665d)',
      'linear-gradient(160deg,#e4ded4,#9b9287)',
      'linear-gradient(160deg,#bdb5a9,#5f574f)',
    ],
  },
  {
    id: 'warm-nostalgia',
    name: 'Warm Nostalgia',
    tagline: 'Terracotta hangat dengan rona senja Kodak.',
    layout: 'strip4',
    bg: '#C85A32',
    ink: '#F6F0E6',
    pattern: 'none',
    previews: [
      'linear-gradient(160deg,#f3c79a,#c85a32)',
      'linear-gradient(160deg,#f6d9b5,#d9774c)',
      'linear-gradient(160deg,#eab48a,#a8472a)',
      'linear-gradient(160deg,#f8e1c4,#cf6a40)',
    ],
  },
  {
    id: 'vintage-mood',
    name: 'Vintage Mood',
    tagline: 'Cokelat zaitun dan grain halus film lama.',
    layout: 'strip3',
    bg: '#5B4A3A',
    ink: '#F1E4CC',
    pattern: 'grain',
    previews: [
      'linear-gradient(160deg,#d8c39a,#7a6143)',
      'linear-gradient(160deg,#c9b083,#6a5238)',
      'linear-gradient(160deg,#e2cfa8,#8a6f4d)',
    ],
  },
  {
    id: 'pastel-pop',
    name: 'Pastel Pop',
    tagline: 'Merah muda permen dengan titik-titik ceria.',
    layout: 'grid',
    bg: '#F4C9C2',
    ink: '#7A3B33',
    pattern: 'dots',
    previews: [
      'linear-gradient(160deg,#fde6e1,#f1a99d)',
      'linear-gradient(160deg,#e8e4fb,#b6aee8)',
      'linear-gradient(160deg,#fff1d6,#f4c27c)',
      'linear-gradient(160deg,#dff3ea,#9ed4bb)',
    ],
  },
  {
    id: 'obsidian-noir',
    name: 'Obsidian Noir',
    tagline: 'Hitam pekat untuk potret dramatis.',
    layout: 'strip3',
    bg: '#1B1817',
    ink: '#F6F0E6',
    pattern: 'none',
    previews: [
      'linear-gradient(160deg,#6b6460,#1f1b19)',
      'linear-gradient(160deg,#8a827c,#2b2624)',
      'linear-gradient(160deg,#5c5551,#171413)',
    ],
  },
  {
    id: 'sunday-polaroid',
    name: 'Sunday Polaroid',
    tagline: 'Satu momen, bingkai lebar untuk catatan.',
    layout: 'polaroid',
    bg: '#FBF8F2',
    ink: '#231F1D',
    pattern: 'none',
    previews: ['linear-gradient(160deg,#f6d6b0,#d47b52)'],
  },
  {
    id: 'cafe-stripes',
    name: 'Café Stripes',
    tagline: 'Garis krem-terracotta seperti tenda kafe.',
    layout: 'grid',
    bg: '#F6F0E6',
    ink: '#C85A32',
    pattern: 'stripes',
    previews: [
      'linear-gradient(160deg,#f3dcc0,#c98a5e)',
      'linear-gradient(160deg,#efe3cf,#b38663)',
      'linear-gradient(160deg,#f7e6cf,#d39a6e)',
      'linear-gradient(160deg,#e9d6bc,#a9764f)',
    ],
  },
]

export function getFrame(id: string | undefined | null): Frame {
  return FRAMES.find((f) => f.id === id) ?? FRAMES[0]
}

export const SWATCHES: { bg: string; ink: string; name: string }[] = [
  { bg: '#FFFFFF', ink: '#231F1D', name: 'Putih' },
  { bg: '#F6F0E6', ink: '#231F1D', name: 'Krem' },
  { bg: '#C85A32', ink: '#F6F0E6', name: 'Terracotta' },
  { bg: '#F4C9C2', ink: '#7A3B33', name: 'Blush' },
  { bg: '#E8C766', ink: '#3A2E12', name: 'Mustard' },
  { bg: '#8FA58A', ink: '#1F2A1D', name: 'Sage' },
  { bg: '#5B4A3A', ink: '#F1E4CC', name: 'Kopi' },
  { bg: '#1B1817', ink: '#F6F0E6', name: 'Noir' },
]

export const PATTERNS: { id: PatternKind; label: string }[] = [
  { id: 'none', label: 'Polos' },
  { id: 'dots', label: 'Titik' },
  { id: 'stripes', label: 'Garis' },
  { id: 'checker', label: 'Kotak' },
  { id: 'grain', label: 'Grain' },
]

export function patternCss(pattern: PatternKind, ink: string): CSSProperties {
  const tint = `${ink}22`
  switch (pattern) {
    case 'dots':
      return { backgroundImage: `radial-gradient(${tint} 1.4px, transparent 1.8px)`, backgroundSize: '10px 10px' }
    case 'stripes':
      return {
        backgroundImage: `repeating-linear-gradient(90deg, ${tint} 0 8px, transparent 8px 16px)`,
      }
    case 'checker':
      return {
        backgroundImage: `conic-gradient(${tint} 25%, transparent 0 50%, ${tint} 0 75%, transparent 0)`,
        backgroundSize: '14px 14px',
      }
    case 'grain':
      return {
        backgroundImage: `radial-gradient(${ink}18 0.8px, transparent 1px), radial-gradient(${ink}10 0.8px, transparent 1px)`,
        backgroundSize: '5px 5px, 7px 7px',
        backgroundPosition: '0 0, 2px 3px',
      }
    default:
      return {}
  }
}

export const FILTERS = [
  { id: 'normal', label: 'Normal', css: 'none' },
  { id: 'bw', label: 'B&W', css: 'grayscale(1) contrast(1.12)' },
  { id: 'warm', label: 'Warm', css: 'sepia(0.22) saturate(1.3) hue-rotate(-8deg) brightness(1.04)' },
  { id: 'vintage', label: 'Vintage', css: 'sepia(0.55) contrast(0.9) brightness(1.06) saturate(0.85)' },
  { id: 'tokyo', label: 'Tokyo', css: 'contrast(1.12) saturate(1.4) hue-rotate(14deg) brightness(1.04)' },
] as const

export type FilterId = (typeof FILTERS)[number]['id']
