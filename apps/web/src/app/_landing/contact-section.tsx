import { Input, Label, buttonVariants, cn } from '@winandwin/ui'
import { ContactForm } from './contact-form'
import type { Copy } from './copy'
import { WhatsAppLink } from './shop-leaves'
import { type Lang, WHATSAPP_DISPLAY } from './text'
import { H2, LEAD, WRAP } from './ui'
import { WhatsAppIcon } from './whatsapp-icon'

const FIELD = 'h-12 text-base'

export function ContactSection({ lang, copy, whatsApp }: { lang: Lang; copy: Copy['contact']; whatsApp: string }) {
  return (
    <section id="contact" className="scroll-mt-16 py-20 lg:py-28">
      <div className={`${WRAP} grid gap-12 lg:grid-cols-[1fr_600px] lg:gap-20`}>
        <div>
          <h2 className={H2}>{copy.title}</h2>
          <p className={LEAD}>{copy.lead}</p>
          <WhatsAppLink
            lang={lang}
            className={cn(buttonVariants({ size: 'lg', className: 'mt-8 w-full sm:w-auto [&_svg]:size-5' }))}
          >
            <WhatsAppIcon />
            {whatsApp}
          </WhatsAppLink>
          <p className="mt-4 font-display text-xl font-bold tabular-nums">{WHATSAPP_DISPLAY}</p>
          <p className="mt-1 text-muted-foreground">{copy.based}</p>
        </div>

        <ContactForm
          copy={{
            send: copy.send,
            sending: copy.sending,
            sentTitle: copy.sentTitle,
            sentText: copy.sentText,
            error: copy.error,
          }}
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="businessName" label={copy.business}>
              <Input id="businessName" name="businessName" required maxLength={200} autoComplete="organization" className={FIELD} />
            </Field>
            <Field id="contactName" label={copy.name}>
              <Input id="contactName" name="contactName" required maxLength={100} autoComplete="name" className={FIELD} />
            </Field>
            <Field id="email" label={copy.email}>
              <Input id="email" name="email" type="email" required maxLength={255} autoComplete="email" className={FIELD} />
            </Field>
            <Field id="phone" label={copy.phone} optional={copy.optional}>
              <Input id="phone" name="phone" type="tel" maxLength={30} autoComplete="tel" className={FIELD} />
            </Field>
          </div>
          <Field id="businessType" label={copy.type}>
            <select
              id="businessType"
              name="businessType"
              required
              defaultValue=""
              className="h-12 w-full rounded-lg border border-input bg-card px-3 text-base shadow-xs focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
            >
              <option value="" disabled>
                {copy.typeChoose}
              </option>
              {Object.entries(copy.types).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </Field>
          <Field id="message" label={copy.message} optional={copy.optional}>
            <textarea
              id="message"
              name="message"
              rows={3}
              className="w-full rounded-lg border border-input bg-card px-3 py-2.5 text-base shadow-xs focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
            />
          </Field>
        </ContactForm>
      </div>
    </section>
  )
}

function Field({
  id,
  label,
  optional,
  children,
}: { id: string; label: string; optional?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id} className="text-[15px]">
        {label}
        {optional && <span className="font-normal text-muted-foreground"> ({optional})</span>}
      </Label>
      {children}
    </div>
  )
}
