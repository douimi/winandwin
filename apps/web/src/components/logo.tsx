/** Brand logo. Set the height with className (e.g. "h-10"); width follows. */
export function Logo({ className = 'h-10', priority }: { className?: string; priority?: boolean }) {
  return (
    <img
      src="/logo.png"
      alt="Win & Win"
      width={640}
      height={274}
      className={`w-auto ${className}`}
      fetchPriority={priority ? 'high' : undefined}
    />
  )
}

/** The gift box alone, for tight spaces. */
export function LogoMark({ className = 'h-8' }: { className?: string }) {
  return (
    <img src="/logo-mark.webp" alt="Win & Win" width={192} height={197} className={`w-auto ${className}`} />
  )
}
