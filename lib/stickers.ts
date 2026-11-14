const S = 'stroke="#231F1D" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"'

const RAW: Record<string, { label: string; svg: string }> = {
  star: {
    label: 'Bintang',
    svg: `<path d="M50 6 L61 37 L94 38 L68 58 L77 91 L50 72 L23 91 L32 58 L6 38 L39 37 Z" fill="#F2B544" ${S}/><path d="M40 30 L46 22" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>`,
  },
  heart: {
    label: 'Hati',
    svg: `<path d="M50 88 C20 66 6 50 6 32 C6 18 17 8 30 8 C39 8 46 13 50 20 C54 13 61 8 70 8 C83 8 94 18 94 32 C94 50 80 66 50 88 Z" fill="#E0685A" ${S}/><ellipse cx="28" cy="28" rx="7" ry="4.5" fill="#fff" opacity=".75" transform="rotate(-35 28 28)"/>`,
  },
  sparkle: {
    label: 'Kilau',
    svg: `<path d="M50 4 C54 36 64 46 96 50 C64 54 54 64 50 96 C46 64 36 54 4 50 C36 46 46 36 50 4 Z" fill="#FFF3D6" ${S}/>`,
  },
  flower: {
    label: 'Bunga',
    svg: `<g fill="#F4C9C2" ${S}><circle cx="50" cy="25" r="18"/><circle cx="73" cy="42" r="18"/><circle cx="64" cy="70" r="18"/><circle cx="36" cy="70" r="18"/><circle cx="27" cy="42" r="18"/></g><circle cx="50" cy="50" r="13" fill="#F2B544" ${S}/>`,
  },
  smile: {
    label: 'Senyum',
    svg: `<circle cx="50" cy="50" r="42" fill="#F2B544" ${S}/><ellipse cx="36" cy="42" rx="5" ry="7" fill="#231F1D"/><ellipse cx="64" cy="42" rx="5" ry="7" fill="#231F1D"/><path d="M30 58 Q50 80 70 58" fill="none" ${S}/><circle cx="26" cy="60" r="6" fill="#E0685A" opacity=".5"/><circle cx="74" cy="60" r="6" fill="#E0685A" opacity=".5"/>`,
  },
  caw: {
    label: 'CAW!',
    svg: `<path d="M12 18 H88 Q94 18 94 24 V62 Q94 68 88 68 H44 L26 88 L30 68 H12 Q6 68 6 62 V24 Q6 18 12 18 Z" fill="#FFFFFF" ${S}/><text x="50" y="53" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="26" fill="#C85A32">CAW!</text>`,
  },
  bolt: {
    label: 'Petir',
    svg: `<path d="M58 4 L18 56 L45 56 L36 96 L82 40 L55 40 Z" fill="#F2B544" ${S}/>`,
  },
  stamp: {
    label: 'Stempel',
    svg: `<circle cx="50" cy="50" r="42" fill="#C85A32" ${S}/><circle cx="50" cy="50" r="33" fill="none" stroke="#F6F0E6" stroke-width="2.5" stroke-dasharray="4 4"/><text x="50" y="47" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="17" fill="#F6F0E6">PiCaw</text><text x="50" y="66" text-anchor="middle" font-family="Arial, sans-serif" font-weight="700" font-size="13" letter-spacing="2" fill="#F6F0E6">2026</text>`,
  },
  cherry: {
    label: 'Ceri',
    svg: `<path d="M50 14 Q44 40 30 60 M50 14 Q60 40 70 58" fill="none" stroke="#3F6B3A" stroke-width="5" stroke-linecap="round"/><path d="M50 14 Q66 8 76 18 Q62 24 50 14 Z" fill="#7FA36B" ${S}/><circle cx="30" cy="68" r="18" fill="#D2423A" ${S}/><circle cx="70" cy="66" r="18" fill="#D2423A" ${S}/><circle cx="24" cy="62" r="4" fill="#fff" opacity=".7"/><circle cx="64" cy="60" r="4" fill="#fff" opacity=".7"/>`,
  },
}

export type StickerKind = keyof typeof RAW

export const STICKERS = Object.entries(RAW).map(([id, s]) => ({
  id: id as StickerKind,
  label: s.label,
  src: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="200" height="200">${s.svg}</svg>`,
  )}`,
}))

export function stickerSrc(kind: StickerKind) {
  return STICKERS.find((s) => s.id === kind)?.src ?? STICKERS[0].src
}
