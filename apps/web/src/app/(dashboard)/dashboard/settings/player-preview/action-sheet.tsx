import { X } from 'lucide-react'
import { PlayerButton, playerTexts, textFor, titleFont } from './player-ui'
import type { PlayerLook } from './types'

const BY_EMAIL = ['email_collect', 'survey_feedback']

/** The panel that slides over the game when the customer wants to play. */
export function ActionSheet({
  look,
  types,
  index,
  hasLink,
}: {
  look: PlayerLook
  /** The shop's active actions, in order */
  types: string[]
  /** The one asked for this play: those before it are done */
  index: number
  /** Without a link, the customer only confirms */
  hasLink: boolean
}) {
  const { theme, game } = look
  const t = playerTexts(look)
  const type = types[index] ?? ''
  const thenPlays = textFor(t.thenPlays, game.type) ?? t.thenPlays.wheel
  const title = textFor(t.cta, type) ?? type
  const doing = textFor(t.ctaDo, type)
  const steps = doing ? [doing, t.comeBack, thenPlays] : [title, thenPlays]
  const button =
    hasLink || !doing ? textFor(t.ctaOpen, type) : (textFor(t.ctaConfirm, type) ?? t.ctaConfirm.default)

  return (
    <div className="absolute inset-0 flex flex-col justify-end bg-[#0f0c18]/60">
      <div
        className="relative flex flex-col items-center gap-5 rounded-t-[26px] px-5 pb-6 pt-7 text-[#171321]"
        style={{ background: theme.paper }}
      >
        <X className="absolute end-5 top-5 size-6" />
        <p className="text-balance px-9 text-2xl leading-[1.15]" style={titleFont(theme)}>
          {type === 'visit_stamp' ? t.preparing : title}
        </p>
        {type === 'visit_stamp' ? (
          <p>{thenPlays}</p>
        ) : BY_EMAIL.includes(type) ? (
          <div className="w-full max-w-[340px] space-y-3.5 text-start">
            <p className="font-semibold">{t.email}</p>
            <div className="!mt-1.5 h-[52px] rounded-[14px] border-2 border-[#6d6878] bg-white" />
            <PlayerButton theme={theme}>{t.submit}</PlayerButton>
          </div>
        ) : (
          <>
            <ol className="w-full max-w-[340px]">
              {steps.map((step, i) => (
                <li
                  key={step}
                  className="relative flex min-h-[34px] items-center gap-3.5 pb-3.5 text-start text-[17px] font-semibold leading-tight last:pb-0"
                >
                  {i < steps.length - 1 && (
                    <span className="absolute -bottom-[17px] start-[15px] top-[17px] w-1 bg-[#171321]" />
                  )}
                  <span className="relative flex size-[34px] shrink-0 items-center justify-center rounded-full bg-[#171321] text-white">
                    {i + 1}
                  </span>
                  {step}
                </li>
              ))}
            </ol>
            <PlayerButton theme={theme}>{button}</PlayerButton>
          </>
        )}
        {look.replay && types.length > 1 && <Progress look={look} types={types} index={index} />}
      </div>
    </div>
  )
}

function Progress({ look, types, index }: { look: PlayerLook; types: string[]; index: number }) {
  const t = playerTexts(look)
  return (
    <div className="w-full max-w-[340px] border-t-2 border-dashed border-[#c9c4cf] pt-4">
      <p className="font-semibold">{t.onePlayEach}</p>
      <ul className="mt-2.5 flex flex-wrap justify-center gap-2 text-sm">
        {types.map((type, i) => (
          <li
            key={type}
            className={`rounded-full border-2 px-3 py-1 ${i === index ? 'border-[#171321] font-bold' : 'border-[#c9c4cf] text-[#56505f]'}`}
          >
            {i < index && '✓ '}
            {textFor(t.ctaShort, type) ?? type}
          </li>
        ))}
      </ul>
    </div>
  )
}
