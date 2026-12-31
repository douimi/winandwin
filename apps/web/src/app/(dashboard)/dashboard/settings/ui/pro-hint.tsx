import { Lock } from 'lucide-react'

/** One line under a control the current plan does not include. */
export function ProHint({ text, link }: { text: string; link: string }) {
  return (
    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
      <Lock aria-hidden="true" className="size-4 text-muted-foreground" />
      {text}
      <a href="/dashboard/upgrade" className="font-semibold text-primary underline-offset-4 hover:underline">
        {link}
      </a>
    </p>
  )
}
