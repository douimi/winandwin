'use client'

import { useCallback, useEffect, useState } from 'react'
import { ApiError, createCta, deleteCta, fetchCtas, updateCta, type CtaItem } from '@/lib/api'
import { endWeight, ranked, splitActions } from './sequence'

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

  const { active, inactive } = splitActions(list ?? [])

  return {
    loading: list === null && !failed,
    failed,
    busy,
    active,
    inactive,
    load,
    reorder: (next: CtaItem[]) => commit([...ranked(next), ...inactive]),
    toggle: (cta: CtaItem) => {
      const others = active.filter((item) => item.id !== cta.id)
      const rest = inactive.filter((item) => item.id !== cta.id)
      const toggled = { ...cta, enabled: !cta.enabled }
      return commit(
        cta.enabled ? [...ranked(others), toggled, ...rest] : [...ranked([...others, toggled]), ...rest],
      )
    },
    saveConfig: (cta: CtaItem, config: Record<string, unknown>) =>
      commit((list ?? []).map((item) => (item.id === cta.id ? { ...item, config } : item))),
    remove: (cta: CtaItem) =>
      commit([...ranked(active.filter((item) => item.id !== cta.id)), ...inactive.filter((item) => item.id !== cta.id)], () =>
        deleteCta(cta.id),
      ),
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
