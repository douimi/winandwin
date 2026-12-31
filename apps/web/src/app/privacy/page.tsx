import { LegalPage, legalMetadata } from '../_legal/legal-page'
import { privacy } from '../_legal/privacy'

export const metadata = legalMetadata('fr', privacy)

export default function Page() {
  return <LegalPage lang="fr" document={privacy} />
}
