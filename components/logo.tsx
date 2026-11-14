import Link from 'next/link'
import { Aperture } from 'lucide-react'
import { cn } from '@/lib/utils'

export function Logo({ className, href = '/#home' }: { className?: string; href?: string }) {
  return (
    <Link href={href} className={cn('flex items-center gap-2 font-serif text-xl tracking-tight', className)}>
      <span className="flex size-8 items-center justify-center rounded-full bg-primary text-primary-foreground">
        <Aperture className="size-4" aria-hidden="true" />
      </span>
      <span>
        PiCaw <span className="italic text-primary">Studio</span>
      </span>
    </Link>
  )
}
