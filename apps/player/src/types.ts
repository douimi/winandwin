export interface GameConfig {
  merchantName: string
  language?: string
  showLogo?: boolean
  showName?: boolean
  merchantLogo?: string
  merchantDescription?: string
  merchantCategory?: string
  atmosphere?: string
  customColors?: { c1: string; c2: string; c3: string }
  monthlyLimitReached?: boolean
  cooldownHours?: number
  ctaMode?: 'one_and_done' | 'replay_with_ctas'
  game: {
    id: string
    type: 'wheel' | 'slots' | 'mystery_box'
    name: string
    description?: string
    branding: {
      primaryColor: string
      secondaryColor: string
      backgroundUrl?: string | null
      logoUrl?: string | null
    }
    prizes: { id: string; name: string; emoji?: string }[]
  }
  requiredActions: { type: string; label: string; weight: number; config?: Record<string, string> }[]
  /** Reviews offered after the game, with no effect on it */
  invitations?: { type: string; config?: Record<string, string> }[]
  minActionsRequired: number
}

export interface SpinResult {
  outcome: 'win' | 'lose'
  prize?: {
    name: string
    description?: string
    emoji?: string
    redemptionConditions?: string[]
  }
  coupon?: {
    code: string
    validFrom: string
    validUntil: string
    redemptionConditions?: string[]
  }
  message?: string
}

export interface PlayerState {
  playerId: string | null
  completedActionsToday: string[]
  completedActionsEver: string[]
  playsToday: number
  maxPlaysPerDay: number
  canPlay: boolean
  lastPlayResult: 'win' | 'lose' | null
  lastCoupon: {
    code: string
    validFrom: string
    validUntil: string
    redemptionConditions?: string[]
  } | null
  nextPlayAt?: string
  maxWinsReached?: boolean
  cooldownHours?: number
  allCtasCompleted?: boolean
  hasWonInCooldown?: boolean
  playerHasEmail?: boolean
}

export type PlayerScreen =
  | 'loading' | 'game' | 'register' | 'result' | 'already-played' | 'limit-reached' | 'merchant-disabled'

/** What every game component receives. */
export interface GameProps {
  prizes: GameConfig['game']['prizes']
  /** True from the request until the end of the animation */
  spinning: boolean
  /** The server's result; null until it arrives */
  result: SpinResult | null
  onPlay: () => void
  /** Called once, when the animation has shown the result */
  onDone: () => void
}
