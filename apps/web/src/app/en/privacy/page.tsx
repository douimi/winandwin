import { LegalPage, legalMetadata } from '../../_legal/legal-page'
import { privacy } from '../../_legal/privacy'

export const metadata = legalMetadata('en', privacy)

export default function Page() {
  return <LegalPage lang="en" document={privacy} />
}
