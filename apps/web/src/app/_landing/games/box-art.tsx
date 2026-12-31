/** The gift box of the logo: four blocks, a lid and a bow. */
export function BoxArt({ open }: { open?: boolean }) {
  const lid = open ? '-translate-y-6 -rotate-12 opacity-0' : ''
  return (
    <svg viewBox="0 0 100 104" className="block w-full overflow-visible" aria-hidden="true">
      <rect x="8" y="36" width="84" height="66" rx="5" className="fill-card" />
      <rect x="11" y="39" width="37" height="28" rx="2" className="fill-raspberry" />
      <rect x="52" y="39" width="37" height="28" rx="2" className="fill-azure" />
      <rect x="11" y="71" width="37" height="28" rx="2" className="fill-amber" />
      <rect x="52" y="71" width="37" height="28" rx="2" className="fill-coral" />
      <rect x="45" y="36" width="10" height="66" className="fill-ribbon" />
      <g className={`origin-[80px_30px] transition-[translate,rotate,opacity] duration-300 ease-out ${lid}`}>
        <rect x="3" y="24" width="94" height="15" rx="4" className="fill-foreground" />
        <rect x="45" y="24" width="10" height="15" className="fill-ribbon" />
        <path
          d="M50 23C40 2 18 4 22 15c3 8 18 9 28 8C60 2 82 4 78 15c-3 8-18 9-28 8Z"
          className="fill-none stroke-ribbon"
          strokeWidth="6"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  )
}
