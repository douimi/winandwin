interface Props {
  color: string
  ribbon: string
  /** Colour of the bow, when the ribbon would not show on the page */
  bow?: string
  open?: boolean
}

/** The present of the logo: flat blocks tied with a ribbon. The lid is a separate group so it can open. */
export function GiftBox({ color, ribbon, bow = ribbon, open }: Props) {
  return (
    <svg class={open ? 'gift is-open' : 'gift'} viewBox="0 0 100 104" aria-hidden="true">
      <path d="M12 46h76v48a6 6 0 0 1-6 6H18a6 6 0 0 1-6-6Z" fill={color} />
      <path d="M12 46h76v9H12Z" fill="#000" opacity=".16" />
      <path d="M42 46h16v54H42Z" fill={ribbon} />
      <g class="gift-lid">
        <path
          d="M50 25C40 4 20 2 18 13c-2 9 14 13 32 12ZM50 25C60 4 80 2 82 13c2 9-14 13-32 12Z"
          fill="none"
          stroke={bow}
          stroke-width="8"
          stroke-linejoin="round"
        />
        <rect x="6" y="26" width="88" height="22" rx="5" fill={color} />
        <path d="M42 26h16v22H42Z" fill={ribbon} />
      </g>
    </svg>
  )
}
