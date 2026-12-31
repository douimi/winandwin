import { cn } from '@winandwin/ui'
import { type ReactNode, useId } from 'react'

/** White section with a title row; children bring their own padding. */
export function Panel({
  title,
  count,
  action,
  children,
  className,
}: { title: string; count?: number; action?: ReactNode; children: ReactNode; className?: string }) {
  const id = useId()
  return (
    <section
      aria-labelledby={id}
      className={cn('overflow-hidden rounded-xl border border-border bg-card', className)}
    >
      <div className="flex min-h-14 items-center justify-between gap-3 border-b border-border px-5 py-2">
        <h2 id={id} className="text-lg">
          {title}
          {count !== undefined && <span className="ml-2 tabular-nums text-muted-foreground">{count}</span>}
        </h2>
        {action}
      </div>
      {children}
    </section>
  )
}

export function PanelEmpty({ children }: { children: ReactNode }) {
  return <p className="px-5 py-8 text-center text-[15px] text-muted-foreground">{children}</p>
}
