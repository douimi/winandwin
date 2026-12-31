import type { ReactNode } from 'react'

export function SectionHead({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="mb-5">
      <h2 className="text-2xl leading-tight">{title}</h2>
      {children && <p className="mt-1 max-w-[60ch] text-[15px] text-muted-foreground">{children}</p>}
    </div>
  )
}
