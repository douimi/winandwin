import { LegalPage, legalMetadata } from '../../_legal/legal-page'
import { confidentiality } from '../../_legal/confidentiality'

export const metadata = legalMetadata('en', confidentiality)

export default function Page() {
  return <LegalPage lang="en" document={confidentiality} />
}
