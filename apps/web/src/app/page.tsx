import { COPY } from './_landing/copy'
import { LandingPage } from './_landing/landing-page'
import { marketingMetadata } from './_landing/routes'

export const metadata = marketingMetadata('fr', '', COPY.fr.meta.title, COPY.fr.meta.description)

export default function HomePage() {
  return <LandingPage lang="fr" />
}
