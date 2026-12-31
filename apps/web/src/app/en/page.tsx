import { COPY } from '../_landing/copy'
import { LandingPage } from '../_landing/landing-page'
import { marketingMetadata } from '../_landing/routes'

export const metadata = marketingMetadata('en', '', COPY.en.meta.title, COPY.en.meta.description)

export default function EnglishHomePage() {
  return <LandingPage lang="en" />
}
