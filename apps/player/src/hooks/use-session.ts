import { useEffect, useMemo, useRef, useState } from 'preact/hooks'
import { fetchGameConfig, fetchPlayerState, spinGame, updatePlayerInfo } from '../api'
import { hasPendingAction, pickSingleAction, type RequiredAction, takePendingAction } from '../lib/actions'
import { getAtmosphere } from '../lib/atmospheres'
import { classifyError, type ErrorKind, withTimeout } from '../lib/errors'
import { generateFingerprint, getHardwareFingerprint } from '../lib/fingerprint'
import { guessLocale, setLocale } from '../lib/i18n'
import { savePrize } from '../lib/saved-prize'
import { applyTheme, lookKey } from '../lib/theme'
import type { GameConfig, PlayerScreen, PlayerState, SpinResult } from '../types'

const query = new URLSearchParams(window.location.search)

/** Dev/test mode: ?testmode=unlimited bypasses daily limits (when the API allows it) */
const IS_TEST_MODE = query.get('testmode') === 'unlimited'

/** Game targeted by the link (/slug?game=<id>); null = the merchant's main game */
const REQUESTED_GAME_ID = query.get('game')

/** Merchant slug from the URL path: /merchant-slug */
export const SLUG = window.location.pathname.replace(/^\//, '') || 'demo'

/** Where the coupon stands once the winner has given an email */
export type Delivery = 'waiting' | 'sending' | 'emailed' | 'not-emailed' | 'failed'

export interface SessionError {
  kind: ErrorKind
  /** The action was done but the game did not start: try that part again only */
  duringSpin: boolean
  /** The shop has another game to offer than the paused one */
  hasMainGame?: boolean
  shopName?: string
}

guessLocale(lookKey(SLUG))

/** Everything that happens between the scan and the coupon. */
export function useSession() {
  const [screen, setScreen] = useState<PlayerScreen>('loading')
  const [config, setConfig] = useState<GameConfig | null>(null)
  const [playerState, setPlayerState] = useState<PlayerState | null>(null)
  const [result, setResult] = useState<SpinResult | null>(null)
  const [error, setError] = useState<SessionError | null>(null)
  const [spinning, setSpinning] = useState(false)
  const [completedActions, setCompletedActions] = useState<string[]>([])
  const [action, setAction] = useState<RequiredAction | null>(null)
  const [actionOpen, setActionOpen] = useState(false)
  const [returnedFrom, setReturnedFrom] = useState(() => takePendingAction(SLUG))
  const [delivery, setDelivery] = useState<Delivery>('waiting')
  const [justWon, setJustWon] = useState(false)
  const [email, setEmail] = useState('')
  const ids = useRef({ fingerprint: '', hardware: '' })

  const theme = useMemo(() => getAtmosphere(config?.atmosphere || 'joyful', config?.customColors), [config])

  // Back from Google, Instagram...: reload, the init flow detects the pending action
  useEffect(() => {
    const onPageShow = (e: PageTransitionEvent) => {
      if (e.persisted && hasPendingAction()) window.location.reload()
    }
    const onVisible = () => {
      if (document.visibilityState === 'visible' && hasPendingAction()) window.location.reload()
    }
    window.addEventListener('pageshow', onPageShow)
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      window.removeEventListener('pageshow', onPageShow)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [])

  function show(gameConfig: GameConfig) {
    if (gameConfig.language) setLocale(gameConfig.language)
    applyTheme(getAtmosphere(gameConfig.atmosphere || 'joyful', gameConfig.customColors), gameConfig, SLUG)
    setConfig(gameConfig)
  }

  function firstScreen(gameConfig: GameConfig, state: PlayerState | null) {
    if (gameConfig.monthlyLimitReached) return setScreen('limit-reached')
    if (!state) return setScreen('game')
    setPlayerState(state)

    if (returnedFrom) {
      const done = gameConfig.requiredActions.find((a) => a.type === returnedFrom)
      if (done) {
        setAction(done)
        setActionOpen(true)
      }
      return setScreen('game')
    }
    if (IS_TEST_MODE) return setScreen('game')
    if (state.hasWonInCooldown && !state.playerHasEmail) {
      // Won, but left before giving an email: the prize is still waiting
      setResult({ outcome: 'win', coupon: state.lastCoupon ?? undefined })
      return setScreen('register')
    }
    const usedUp = !state.canPlay && state.playsToday >= state.maxPlaysPerDay
    if (state.hasWonInCooldown || state.maxWinsReached || state.allCtasCompleted || usedUp) return setScreen('already-played')
    setCompletedActions(state.completedActionsToday)
    setScreen('game')
  }

  /** A paused game says nothing about the shop: its main game gives language, colours and a way out. */
  async function fallBackToMainGame(): Promise<Partial<SessionError>> {
    if (!REQUESTED_GAME_ID) return {}
    try {
      const main: GameConfig = await withTimeout(fetchGameConfig(SLUG))
      show(main)
      return { hasMainGame: true, shopName: main.merchantName }
    } catch {
      return {}
    }
  }

  useEffect(() => {
    let cancelled = false

    async function init() {
      try {
        const configRequest = fetchGameConfig(SLUG, REQUESTED_GAME_ID)
        // Reported by the await below; this only avoids an "unhandled" warning
        configRequest.catch(() => {})
        const fingerprint = await generateFingerprint()
        const hardware = getHardwareFingerprint()
        ids.current = { fingerprint, hardware }

        const [gameConfig, state] = await withTimeout(
          Promise.all([configRequest, fetchPlayerState(SLUG, fingerprint, hardware, REQUESTED_GAME_ID)]),
        )
        if (cancelled) return
        show(gameConfig)
        firstScreen(gameConfig, state)
      } catch (err) {
        if (cancelled) return
        const kind = classifyError(err)
        if (kind === 'disabled') return setScreen('merchant-disabled')
        const wayOut = kind === 'noGame' ? await fallBackToMainGame() : {}
        if (!cancelled) setError({ kind, duringSpin: false, ...wayOut })
      }
    }

    init()
    return () => { cancelled = true }
  }, [])

  async function spin(actions: string[]) {
    if (spinning || !config || !ids.current.fingerprint) return
    setError(null)
    setSpinning(true)
    try {
      const { fingerprint, hardware } = ids.current
      setResult(await withTimeout(
        spinGame(SLUG, fingerprint, actions, IS_TEST_MODE, hardware || undefined, config.game.id),
      ))
    } catch (err) {
      const kind = classifyError(err)
      setSpinning(false)
      if (kind === 'monthlyLimit') setScreen('limit-reached')
      else setError({ kind, duringSpin: true, shopName: config.merchantName })
    }
  }

  const doneEver = () => [...new Set([...(playerState?.completedActionsEver ?? []), ...completedActions])]

  /** The customer wants to play: ask for one action first, unless all are done */
  function play() {
    if (!config || spinning) return
    const next = pickSingleAction(config.requiredActions, doneEver())
    if (next) {
      setAction(next)
      setActionOpen(true)
    } else {
      spin(completedActions)
    }
  }

  function completeAction(type: string, givenEmail?: string) {
    if (givenEmail) setEmail(givenEmail)
    setCompletedActions([type])
    setActionOpen(false)
    // Let the sheet close first
    setTimeout(() => spin([type]), 400)
  }

  /** The animation is over */
  function finishSpin() {
    setSpinning(false)
    const won = result?.outcome === 'win'
    setJustWon(won)
    setScreen(won ? 'register' : 'result')
  }

  async function register(name: string, address: string) {
    setEmail(address)
    setDelivery('sending')
    try {
      // /register creates the coupon, and returns the prize again for winners
      // who come back later without a fresh spin
      const answer = await withTimeout(
        updatePlayerInfo(SLUG, ids.current.fingerprint, name, address, ids.current.hardware || undefined),
      )
      const prize = answer.prize ? { ...result?.prize, ...answer.prize } : result?.prize
      const coupon = answer.coupon ?? result?.coupon
      setResult({ outcome: 'win', prize, coupon })
      if (coupon && prize) savePrize(coupon.code, prize)
      setDelivery(!coupon ? 'failed' : answer.emailSent ? 'emailed' : 'not-emailed')
    } catch {
      // The win is recorded on the server: show it, with a button to try again
      setDelivery('failed')
    }
    setScreen('result')
  }

  const nextAction = config && pickSingleAction(config.requiredActions, doneEver())
  const canReplay = !!nextAction && (config.ctaMode === 'replay_with_ctas' || IS_TEST_MODE)

  /** "Play again" on the lose screen: straight to the next action */
  function playAgain() {
    if (!nextAction) return
    const completedActionsEver = doneEver()
    if (playerState) setPlayerState({ ...playerState, completedActionsEver })
    setResult(null)
    setCompletedActions([])
    setReturnedFrom(null)
    setAction(nextAction)
    setScreen('game')
    setTimeout(() => setActionOpen(true), 100)
  }

  return {
    screen, config, theme, error, playerState, result, spinning, action, returnedFrom, delivery, justWon, email,
    actionOpen, nextAction, canReplay, doneEver: doneEver(),
    closeAction: () => setActionOpen(false),
    play, completeAction, finishSpin, register, playAgain,
    retrySpin: () => spin(completedActions),
  }
}

export type Session = ReturnType<typeof useSession>
