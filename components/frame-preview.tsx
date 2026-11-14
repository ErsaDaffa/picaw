import { cn } from '@/lib/utils'
import { patternCss, type Frame } from '@/lib/frames'
import { getGeometry } from '@/lib/render-strip'

function Silhouette({ variant }: { variant: number }) {
  const shift = [0, -10, 8, -4][variant % 4]
  const two = variant % 2 === 1
  return (
    <svg viewBox="0 0 160 120" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <circle cx={120} cy={28} r={16} fill="#fff" opacity={0.35} />
      <g fill="#fff" opacity={0.42}>
        <circle cx={80 + shift} cy={58} r={17} />
        <path d={`M${44 + shift} 120 Q${48 + shift} 80 ${80 + shift} 80 Q${112 + shift} 80 ${116 + shift} 120 Z`} />
      </g>
      {two && (
        <g fill="#fff" opacity={0.28}>
          <circle cx={118 + shift} cy={66} r={13} />
          <path d={`M${92 + shift} 120 Q${95 + shift} 86 ${118 + shift} 86 Q${141 + shift} 86 ${144 + shift} 120 Z`} />
        </g>
      )}
    </svg>
  )
}

type Props = {
  frame: Pick<Frame, 'layout' | 'bg' | 'ink' | 'pattern' | 'previews'>
  photos?: string[]
  caption?: string
  className?: string
}

export function FramePreview({ frame, photos, caption, className }: Props) {
  const geo = getGeometry(frame.layout)
  const pct = (v: number, total: number) => `${(v / total) * 100}%`
  return (
    <div
      className={cn('@container relative overflow-hidden', className)}
      style={{ aspectRatio: `${geo.width} / ${geo.height}`, backgroundColor: frame.bg, ...patternCss(frame.pattern, frame.ink) }}
    >
      {geo.slots.map((slot, i) => (
        <div
          key={i}
          className="absolute overflow-hidden rounded-[2px]"
          style={{
            left: pct(slot.x, geo.width),
            top: pct(slot.y, geo.height),
            width: pct(slot.w, geo.width),
            height: pct(slot.h, geo.height),
            background: frame.previews[i % frame.previews.length],
          }}
        >
          {photos?.[i] ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={photos[i]} alt="" className="h-full w-full object-cover" />
          ) : (
            <Silhouette variant={i} />
          )}
        </div>
      ))}
      <div
        className="absolute inset-x-0 flex flex-col items-center justify-center gap-[1.5cqw] px-[4cqw] text-center"
        style={{ top: pct(geo.footer.y, geo.height), height: pct(geo.footer.h, geo.height), color: frame.ink }}
      >
        {caption && <span className="font-serif text-[7cqw] italic leading-none">{caption}</span>}
        <span className="text-[2.6cqw] font-semibold tracking-[0.25em] opacity-70">PICAW STUDIO • 2026</span>
      </div>
    </div>
  )
}
