import { useEffect, useRef, useState } from 'preact/hooks'
import type { Delivery } from '../hooks/use-session'
import type { AtmosphereTheme } from '../lib/atmospheres'
import { fill, useT } from '../lib/i18n'
import type { GameConfig, SpinResult } from '../types'
import { Confetti } from './confetti'
import { EmailField, isValidEmail } from './email-field'
import { Invitations } from './invitations'
import { Page } from './page'
import { Ticket } from './ticket'

interface Props {
  config: GameConfig
  theme: AtmosphereTheme
  result: SpinResult | null
  /** The coupon has been asked for */
  registered: boolean
  delivery: Delivery
  email: string
  /** Fresh from the game, as opposed to coming back later */
  justWon: boolean
  onRegister: (name: string, email: string) => void
}

/** The printer pushes the prize ticket out; the form below gets the code printed on its stub. */
export function WinScreen({ config, theme, result, registered, delivery, email, justWon, onRegister }: Props) {
  const t = useT().player
  const shopName = config.merchantName
  const coupon = registered ? result?.coupon : undefined
  const title = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    window.scrollTo(0, 0)
    title.current?.focus({ preventScroll: true })
  }, [registered])

  return (
    <Page>
      {justWon && !registered && <Confetti colors={[...theme.wheelColors, theme.buttonBg]} />}
      <h1 ref={title} tabIndex={-1}>{coupon ? t.couponReady : t.congratulations}</h1>
      <div class={justWon ? 'printer is-printing' : 'printer'}>
        <div class="printer-slot" />
        <div class="printer-out">
          <Ticket shopName={shopName} prize={result?.prize} coupon={coupon} />
        </div>
      </div>
      {coupon && (
        <p class="note" role="status">
          {delivery === 'emailed' ? fill(t.emailSent, { email: `\u2068${email}\u2069` }) : t.emailNotSent}
        </p>
      )}
      <RegisterForm
        hidden={!!coupon}
        shopName={shopName}
        initialEmail={email}
        delivery={delivery}
        onRegister={onRegister}
      />
      {coupon && <Invitations config={config} />}
    </Page>
  )
}

interface FormProps {
  /** Kept mounted so what was typed is still there if the coupon fails */
  hidden: boolean
  shopName: string
  initialEmail: string
  delivery: Delivery
  onRegister: (name: string, email: string) => void
}

function RegisterForm({ hidden, shopName, initialEmail, delivery, onRegister }: FormProps) {
  const t = useT().player
  const [name, setName] = useState('')
  const [email, setEmail] = useState(initialEmail)
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({})
  const form = useRef<HTMLFormElement>(null)
  if (hidden) return null

  function submit(e: Event) {
    e.preventDefault()
    const found = {
      name: name.trim() ? undefined : t.nameRequired,
      email: isValidEmail(email) ? undefined : email.trim() ? t.validEmail : t.emailRequired,
    }
    setErrors(found)
    if (found.name || found.email) {
      form.current?.querySelector<HTMLInputElement>(found.name ? '#name' : '#email')?.focus()
      return
    }
    onRegister(name.trim(), email.trim())
  }

  const sending = delivery === 'sending'
  return (
    <form class="form" ref={form} onSubmit={submit} noValidate>
      <h2>{t.enterDetails}</h2>
      <div class="field">
        <label for="name">{t.name}</label>
        <input
          id="name"
          name="name"
          type="text"
          autocomplete="name"
          autocapitalize="words"
          enterkeyhint="next"
          value={name}
          onInput={(e) => { setName(e.currentTarget.value); setErrors({ ...errors, name: undefined }) }}
          aria-invalid={!!errors.name}
          aria-describedby={errors.name ? 'name-error' : undefined}
        />
        {errors.name && <p id="name-error" class="field-error" role="alert">{errors.name}</p>}
      </div>
      <EmailField
        value={email}
        error={errors.email}
        hint={fill(t.emailWhy, { shop: shopName })}
        onInput={(value) => { setEmail(value); setErrors({ ...errors, email: undefined }) }}
      />
      {delivery === 'failed' && <p class="form-error" role="alert">{t.couponFailed}</p>}
      <button class="button" type="submit" disabled={sending}>{sending ? t.sending : t.claimPrize}</button>
    </form>
  )
}
