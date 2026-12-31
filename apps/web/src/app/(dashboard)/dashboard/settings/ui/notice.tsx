import { cn } from '@winandwin/ui'
import { CircleAlert, Info, TriangleAlert } from 'lucide-react'
import type { ReactNode } from 'react'

const TONES = {
  info: { box: 'bg-secondary text-foreground', Icon: Info },
  warning: { box: 'bg-warning-soft text-warning', Icon: TriangleAlert },
  danger: { box: 'bg-destructive-soft text-destructive', Icon: CircleAlert },
}

export function Notice({
  tone = 'info',
  className,
  children,
}: { tone?: keyof typeof TONES; className?: string; children: ReactNode }) {
  const { box, Icon } = TONES[tone]
  return (
    <div
      role={tone === 'danger' ? 'alert' : undefined}
      className={cn('flex gap-3 rounded-xl px-4 py-3 text-sm', box, className)}
    >
      <Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  )
}
