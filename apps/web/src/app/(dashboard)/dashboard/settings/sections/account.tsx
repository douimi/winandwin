import { Button, Card } from '@winandwin/ui'
import type { SettingsText } from '../text'
import { SectionHead } from '../ui/section-head'

export function AccountSection({ text }: { text: SettingsText }) {
  const t = text.account
  return (
    <section>
      <SectionHead title={text.sections.account}>{t.intro}</SectionHead>
      <Card className="flex flex-col items-start gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div>
          <h3 className="text-lg">{t.remove}</h3>
          <p className="mt-1 max-w-[56ch] text-sm text-muted-foreground">{t.removeHelp}</p>
        </div>
        <Button type="button" variant="destructive" disabled className="shrink-0">
          {t.removeButton}
        </Button>
      </Card>
    </section>
  )
}
