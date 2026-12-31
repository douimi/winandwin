import { Pill } from '@/components/app-ui'
import type { AdminText } from '../../admin-text'

/** Paid plans stand out from the free one. */
export function PlanPill({ tier, txt }: { tier: string; txt: AdminText }) {
  return <Pill tone={tier === 'free' ? 'neutral' : 'brand'}>{txt.tiers[tier] ?? tier}</Pill>
}
