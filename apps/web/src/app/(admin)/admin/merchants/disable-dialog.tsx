import { Button } from '@winandwin/ui'
import { Modal } from '@/app/(dashboard)/dashboard/coupons/_ui/modal'
import { useAdmin } from '../../admin-lang-context'
import { MERCHANTS_TEXT } from './text'

export function DisableDialog({
  name,
  onConfirm,
  onClose,
}: { name: string; onConfirm: () => void; onClose: () => void }) {
  const { txt, lang } = useAdmin()
  const t = MERCHANTS_TEXT[lang]
  return (
    <Modal
      title={t.disableTitle}
      lang={lang}
      onClose={onClose}
      footer={
        <>
          <Button type="button" variant="outline" onClick={onClose}>
            {txt.cancel}
          </Button>
          <Button type="button" variant="destructive" onClick={onConfirm}>
            {t.disable}
          </Button>
        </>
      }
    >
      <p className="font-semibold">{name}</p>
      <p className="mt-1 text-muted-foreground">{t.disableBody}</p>
    </Modal>
  )
}
