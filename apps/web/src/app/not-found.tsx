import type { Metadata } from 'next'
import { MessagePage, messageLink } from './_landing/message-page'

export const metadata: Metadata = { title: 'Page introuvable', robots: { index: false } }

export default function NotFound() {
  return (
    <MessagePage title="Cette page n’existe pas" titleEn="This page does not exist">
      <p>L’adresse a changé ou contient une erreur.</p>
      <p lang="en">The address has changed or has a mistake in it.</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <a href="/" className={messageLink.primary}>
          Aller à l’accueil
        </a>
        <a href="/dashboard" className={messageLink.quiet}>
          Ouvrir mon tableau de bord
        </a>
      </div>
    </MessagePage>
  )
}
