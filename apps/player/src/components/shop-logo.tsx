import { useState } from 'preact/hooks'

/** The shop's logo, or its initial when there is none or the image fails (links expire). */
export function ShopLogo({ src, name, alt = '' }: { src?: string; name: string; alt?: string }) {
  const [failed, setFailed] = useState(false)
  if (!src || failed) return <span>{name.charAt(0).toUpperCase()}</span>
  return <img src={src} alt={alt} onError={() => setFailed(true)} />
}
