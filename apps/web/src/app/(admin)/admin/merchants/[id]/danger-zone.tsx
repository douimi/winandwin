'use client'

import { Button } from '@winandwin/ui'
import { useRouter } from 'next/navigation'
import { type ReactNode, useState } from 'react'
import { type AdminMerchantDetail, deleteMerchant, resetMerchantPlays } from '@/lib/admin-api'
import { Modal } from '@/app/(dashboard)/dashboard/coupons/_ui/modal'
import { useAdmin } from '../../../admin-lang-context'
import { Panel } from '../../_ui/panel'
import { MERCHANTS_TEXT } from '../text'

/** Everything that hurts, in one place at the end of the page, each behind its own confirmation. */
export function DangerZone({
  merchant,
  onDisable,
  onReset,
  notify,
}: {
  merchant: AdminMerchantDetail['merchant']
  onDisable: () => void
  onReset: () => void
  notify: (tone: 'success' | 'error', text: string) => void
}) {
  const { txt, lang } = useAdmin()
  const t = MERCHANTS_TEXT[lang]
  const router = useRouter()
  const [asking, setAsking] = useState<'reset' | 'delete' | null>(null)
  const [busy, setBusy] = useState(false)
  const [typedName, setTypedName] = useState('')
  const nameMatches = typedName.trim().toLowerCase() === merchant.name.trim().toLowerCase()

  function close() {
    setAsking(null)
    setTypedName('')
  }

  async function run(action: () => Promise<void>) {
    setBusy(true)
    try {
      await action()
    } catch {
      notify('error', txt.actionFailed)
    } finally {
      setBusy(false)
      close()
    }
  }

  const reset = () =>
    run(async () => {
      const { deletedCount } = await resetMerchantPlays(merchant.id)
      notify('success', `${deletedCount} ${t.resetDone}`)
      onReset()
    })

  const remove = () =>
    run(async () => {
      await deleteMerchant(merchant.id)
      router.replace('/admin/merchants')
    })

  return (
    <Panel title={t.dangerTitle}>
      <div className="divide-y divide-border">
        {!merchant.disabled && (
          <Row title={t.offlineAction} body={t.offlineActionBody}>
            <Button type="button" variant="outline" onClick={onDisable}>
              {t.disable}
            </Button>
          </Row>
        )}
        <Row title={t.resetTitle} body={t.resetBody}>
          <Button type="button" variant="outline" onClick={() => setAsking('reset')}>
            {t.reset}
          </Button>
        </Row>
        <Row title={t.deleteTitle} body={t.deleteBody}>
          <Button
            type="button"
            variant="outline"
            onClick={() => setAsking('delete')}
            className="border-destructive text-destructive hover:border-destructive hover:bg-destructive-soft"
          >
            {t.delete}
          </Button>
        </Row>
      </div>

      {asking === 'reset' && (
        <Modal
          title={t.resetConfirmTitle}
          lang={lang}
          onClose={close}
          footer={
            <>
              <Button type="button" variant="outline" onClick={close}>
                {txt.cancel}
              </Button>
              <Button type="button" variant="destructive" disabled={busy} onClick={reset}>
                {busy ? t.deleting : t.reset}
              </Button>
            </>
          }
        >
          <p className="font-semibold">{merchant.name}</p>
          <p className="mt-1 text-muted-foreground">{t.resetConfirmBody}</p>
        </Modal>
      )}

      {asking === 'delete' && (
        <Modal
          title={t.deleteConfirmTitle}
          lang={lang}
          onClose={close}
          footer={
            <>
              <Button type="button" variant="outline" onClick={close}>
                {txt.cancel}
              </Button>
              <Button type="button" variant="destructive" disabled={!nameMatches || busy} onClick={remove}>
                {busy ? t.deleting : t.deleteForever}
              </Button>
            </>
          }
        >
          <p className="text-muted-foreground">{t.deleteConfirmBody}</p>
          <label htmlFor="confirm-name" className="mt-4 block">
            {t.deleteType} <strong className="select-all">{merchant.name}</strong>
          </label>
          <input
            id="confirm-name"
            value={typedName}
            onChange={(event) => setTypedName(event.target.value)}
            autoComplete="off"
            className="mt-2 h-11 w-full rounded-lg border border-input bg-card px-3 focus-visible:border-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-destructive/30"
          />
        </Modal>
      )}
    </Panel>
  )
}

function Row({ title, body, children }: { title: string; body: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between [&>button]:max-sm:h-11">
      <div>
        <h3 className="font-sans text-[15px] font-semibold tracking-normal">{title}</h3>
        <p className="max-w-[60ch] text-[15px] text-muted-foreground">{body}</p>
      </div>
      {children}
    </div>
  )
}
