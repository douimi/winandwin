'use client'

import { useCallback, useEffect, useState } from 'react'
import { ApiError, createCta, deleteCta, fetchCtas, updateCta, type CtaItem } from '@/lib/api'
import { endWeight, isInvitation, ranked, splitActions } from './sequence'

/**
 * The merchant's actions. Every change shows at once, then is saved; if the
 * save fails the list goes back to what the server has.
 */
export function useActions(merchantId: string) {
  const [list, setList] = useState<CtaItem[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    if (!merchantId) return
    setFailed(false)
    try {
      setList(await fetchCtas(merchantId))
    } catch {
      setFailed(true)
    }
  }, [merchantId])

  useEffect(() => {
    load()
  }, [load])

  /** Saves what differs between the current list and `next`. */
  async function commit(next: CtaItem[], before?: () => Promise<unknown>): Promise<boolean> {
    const current = new Map((list ?? []).map((cta) => [cta.id, cta]))
    setList(next)
    setBusy(true)
    try {
      await before?.()
      await Promise.all(
        next.map((cta) => {
          const old = current.get(cta.id)
          if (!old) return null
          const changes = {
            ...(cta.enabled !== old.enabled && { enabled: cta.enabled }),
            ...(cta.weight !== old.weight && { weight: cta.weight }),
            ...(cta.config !== old.config && { config: cta.config }),
          }
          return Object.keys(changes).length > 0 ? updateCta(cta.id, changes) : null
        }),
      )
      return true
    } catch {
      await load()
      return false
    } finally {
      setBusy(false)
    }
  }

  const { active, invitations, inactive } = splitActions(list ?? [])
  const without = (items: CtaItem[], cta: CtaItem) => items.filter((item) => item.id !== cta.id)

  /** Replaces one action; `next` takes the end of the sequence if it joins it. */
  function replace(cta: CtaItem, next: CtaItem) {
    const joins = next.enabled && !isInvitation(next)
    return commit([
      ...ranked(joins ? [...without(active, cta), next] : without(active, cta)),
      ...without([...invitations, ...inactive], cta),
      ...(joins ? [] : [next]),
    ])
  }

  return {
    loading: list === null && !failed,
    failed,
    busy,
    active,
    invitations,
    inactive,
    load,
    reorder: (next: CtaItem[]) => commit([...ranked(next), ...invitations, ...inactive]),
    toggle: (cta: CtaItem) => replace(cta, { ...cta, enabled: !cta.enabled }),
    /** Stop asking for it before the game, propose it afterwards. */
    askAfter: (cta: CtaItem) => replace(cta, { ...cta, config: { ...cta.config, moment: 'after' } }),
    saveConfig: (cta: CtaItem, config: Record<string, unknown>) =>
      commit((list ?? []).map((item) => (item.id === cta.id ? { ...item, config } : item))),
    remove: (cta: CtaItem) =>
      commit([...ranked(without(active, cta)), ...without([...invitations, ...inactive], cta)], () => deleteCta(cta.id)),
    /** Returns null on success, else why it was refused. */
    add: async (type: string, config: Record<string, string>): Promise<null | 'limit' | 'error'> => {
      try {
        const created = await createCta({ merchantId, type, enabled: true, weight: endWeight(active.length), config })
        setList((current) => [...(current ?? []), created])
        return null
      } catch (error) {
        return error instanceof ApiError && error.code === 'TIER_LIMIT' ? 'limit' : 'error'
      }
    },
  }
}
