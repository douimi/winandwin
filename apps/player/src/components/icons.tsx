import type { ComponentChildren } from 'preact'

function Icon({ children }: { children: ComponentChildren }) {
  return (
    <svg
      viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor"
      stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"
    >
      {children}
    </svg>
  )
}

export const Close = () => <Icon><path d="M6 6l12 12M18 6 6 18" /></Icon>
export const Check = () => <Icon><path d="M5 13l4.5 4.5L19 7" /></Icon>
