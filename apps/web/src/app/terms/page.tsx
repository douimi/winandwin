import { LegalPage, legalMetadata } from '../_legal/legal-page'
import { terms } from '../_legal/terms'

export const metadata = legalMetadata('fr', terms)

export default function Page() {
  return <LegalPage lang="fr" document={terms} />
}
