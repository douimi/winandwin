import { useEffect, useState } from 'react'
import {
  addPrize,
  deletePrize,
  type GameDetail,
  resetPrize,
  type UpdateGamePayload,
  updateGame,
  updatePrize,
} from '@/lib/api'
import {
  changedFields,
  findPrizeProblem,
  isPrizeDirty,
  newPrize,
  type PrizeDraft,
  prizeToDraft,
  toNewPrizePayload,
} from '../editor/prize-model'

interface Settings {
  name: string
  description: string
  winRate: number
}

/** Edits to a saved game: kept locally, then saved together. */
export function useGameDraft(initial: GameDetail) {
  const [saved, setSaved] = useState<Settings>(() => ({
    name: initial.name,
    description: initial.description ?? '',
    winRate: Math.round(Number(initial.globalWinRate) || 30),
  }))
  const [settings, setSettings] = useState(saved)
  const [status, setStatus] = useState(initial.status)
  const [savedPrizes, setSavedPrizes] = useState<PrizeDraft[]>(() => initial.prizes.map(prizeToDraft))
  const [prizes, setPrizes] = useState(savedPrizes)
  const [saving, setSaving] = useState(false)

  const savedOf = (prize: PrizeDraft) => savedPrizes.find((p) => p.id !== null && p.id === prize.id)
  const isDirty = (prize: PrizeDraft) => isPrizeDirty(prize, savedOf(prize))
  const settingsDirty =
    settings.name.trim() !== saved.name ||
    settings.description !== saved.description ||
    settings.winRate !== saved.winRate
  const dirty = settingsDirty || prizes.some(isDirty)

  // Closing the tab with unsaved work asks first
  useEffect(() => {
    if (!dirty) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  async function saveSettings() {
    const patch: UpdateGamePayload = {}
    const name = settings.name.trim()
    if (name !== saved.name) patch.name = name
    if (settings.description !== saved.description) patch.description = settings.description
    if (settings.winRate !== saved.winRate) patch.globalWinRate = settings.winRate
    if (Object.keys(patch).length === 0) return
    await updateGame(initial.id, patch)
    setSaved({ ...settings, name })
    setSettings((s) => ({ ...s, name }))
  }

  async function savePrize(draft: PrizeDraft) {
    const before = savedOf(draft)
    let result = draft
    if (draft.id === null) {
      result = prizeToDraft(await addPrize(initial.id, toNewPrizePayload(draft)))
    } else if (before) {
      const patch = changedFields(draft, before)
      if (Object.keys(patch).length > 0) result = prizeToDraft(await updatePrize(draft.id, patch))
    }
    // Keep the React key: the card stays open and in place
    const next = { ...result, key: draft.key }
    setPrizes((list) => list.map((p) => (p.key === draft.key ? next : p)))
    setSavedPrizes((list) => (before ? list.map((p) => (p.id === before.id ? next : p)) : [...list, next]))
  }

  return {
    settings,
    changeSettings: (patch: Partial<Settings>) => setSettings((s) => ({ ...s, ...patch })),
    savedName: saved.name,
    status,
    prizes,
    dirty,
    saving,
    isDirty,

    /** The first prize that cannot be saved as it is */
    invalidPrize: () => prizes.find((p) => isDirty(p) && findPrizeProblem(p)),

    async changeStatus(next: string) {
      await updateGame(initial.id, { status: next })
      setStatus(next)
    },

    /** Saves one by one: what succeeded stays saved if a later one fails. */
    async save() {
      setSaving(true)
      try {
        await saveSettings()
        for (const prize of prizes.filter(isDirty)) await savePrize(prize)
      } finally {
        setSaving(false)
      }
    },

    discard() {
      setSettings(saved)
      setPrizes(savedPrizes)
    },

    add() {
      const prize = newPrize()
      setPrizes((list) => [...list, prize])
      return prize.key
    },

    change(key: string, patch: Partial<PrizeDraft>) {
      setPrizes((list) => list.map((p) => (p.key === key ? { ...p, ...patch } : p)))
    },

    async remove(prize: PrizeDraft) {
      if (prize.id !== null) await deletePrize(prize.id)
      setPrizes((list) => list.filter((p) => p.key !== prize.key))
      setSavedPrizes((list) => list.filter((p) => p.key !== prize.key))
    },

    async reset(prize: PrizeDraft) {
      if (prize.id === null) return
      const { totalWon } = await resetPrize(prize.id)
      const clear = (list: PrizeDraft[]) => list.map((p) => (p.key === prize.key ? { ...p, totalWon } : p))
      setPrizes(clear)
      setSavedPrizes(clear)
    },
  }
}
