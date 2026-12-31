'use client'

import { Button } from '@winandwin/ui'
import { useEffect, useRef, useState } from 'react'
import type { SettingsText } from './text'
import { Modal } from './ui/modal'

/**
 * Asks before unsaved changes are lost: our own dialog for links inside the
 * dashboard, the browser's for closing or reloading the tab.
 */
export function LeaveGuard({
  dirty,
  text,
  onSave,
}: { dirty: boolean; text: SettingsText; onSave: () => Promise<boolean> }) {
  const [target, setTarget] = useState<string | null>(null)
  const leaving = useRef(false)

  useEffect(() => {
    if (!dirty) return

    function onBeforeUnload(event: BeforeUnloadEvent) {
      if (!leaving.current) event.preventDefault()
    }
    function onClick(event: MouseEvent) {
      const link = (event.target as Element).closest?.('a')
      if (!link || link.target === '_blank' || link.hasAttribute('download')) return
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.button !== 0) return
      if (link.pathname === window.location.pathname && link.origin === window.location.origin) return
      event.preventDefault()
      event.stopPropagation()
      setTarget(link.href)
    }

    window.addEventListener('beforeunload', onBeforeUnload)
    document.addEventListener('click', onClick, true)
    return () => {
      window.removeEventListener('beforeunload', onBeforeUnload)
      document.removeEventListener('click', onClick, true)
    }
  }, [dirty])

  if (!target) return null

  function leave() {
    leaving.current = true
    if (target) window.location.assign(target)
  }

  return (
    <Modal title={text.leaveTitle} closeLabel={text.leaveStay} onClose={() => setTarget(null)}>
      <p className="text-[15px] text-muted-foreground">{text.leaveBody}</p>
      <div className="mt-6 flex flex-col gap-2 sm:flex-row-reverse">
        <Button
          type="button"
          className="h-11"
          onClick={async () => {
            if (await onSave()) leave()
            else setTarget(null)
          }}
        >
          {text.leaveSave}
        </Button>
        <Button type="button" variant="outline" className="h-11" onClick={leave}>
          {text.leaveDiscard}
        </Button>
      </div>
    </Modal>
  )
}
