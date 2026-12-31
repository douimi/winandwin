'use client'

import { useEffect } from 'react'
import { MessagePage, messageLink } from './_landing/message-page'
import { whatsAppUrl } from './_landing/text'

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error('Unhandled error:', error)
  }, [error])

  return (
    <MessagePage title="La page n’a pas pu s’afficher" titleEn="This page could not be shown">
      <p>
        Réessayez dans un instant. Si cela continue,{' '}
        <a href={whatsAppUrl('fr')} className="text-foreground underline underline-offset-4">
          écrivez-nous sur WhatsApp
        </a>
        .
      </p>
      <p lang="en">Try again in a moment. If it keeps happening, message us on WhatsApp.</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <button type="button" onClick={reset} className={messageLink.primary}>
          Réessayer
        </button>
        <a href="/" className={messageLink.quiet}>
          Aller à l’accueil
        </a>
      </div>
    </MessagePage>
  )
}
