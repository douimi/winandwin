'use client'

import { Button } from '@winandwin/ui'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useState } from 'react'
import type { CtaItem } from '@/lib/api'
import { ActionSheet } from '../settings/player-preview/action-sheet'
import { PhoneFrame } from '../settings/player-preview/phone-frame'
import { PlayerScreen } from '../settings/player-preview/player-screen'
import type { PlayerLook } from '../settings/player-preview/types'
import { savedLink } from './catalog'
import type { ActionsText } from './text'

/** The customer's screen, play after play: each one asks for the next action of the list. */
export function CustomerPreview({ look, actions, text }: { look: PlayerLook; actions: CtaItem[]; text: ActionsText }) {
  const [play, setPlay] = useState(0)
  const types = actions.map((cta) => cta.type)
  const index = Math.min(play, Math.max(types.length - 1, 0))
  const current = actions[index]

  return (
    <div className="space-y-4 text-center">
      <PhoneFrame label={text.preview}>
        <PlayerScreen look={look}>
          {current && (
            <ActionSheet
              look={look}
              types={types}
              index={index}
              hasLink={savedLink(current.type, current.config) !== null}
            />
          )}
        </PlayerScreen>
      </PhoneFrame>
      {types.length > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="size-11 sm:size-10"
            aria-label={text.previousPlay}
            disabled={index === 0}
            onClick={() => setPlay(index - 1)}
          >
            <ChevronLeft />
          </Button>
          <p aria-live="polite" className="w-32 text-sm font-semibold tabular-nums">
            {text.previewPlay(index + 1, types.length)}
          </p>
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="size-11 sm:size-10"
            aria-label={text.nextPlay}
            disabled={index === types.length - 1}
            onClick={() => setPlay(index + 1)}
          >
            <ChevronRight />
          </Button>
        </div>
      )}
    </div>
  )
}
