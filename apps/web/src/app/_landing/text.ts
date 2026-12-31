export type Lang = 'fr' | 'en'

export const WHATSAPP_DISPLAY = '+212 6 28 82 37 17'
const WHATSAPP_NUMBER_E164 = '212628823717'

/** WhatsApp chat with a ready-made message, naming the shop when we know it. */
export function whatsAppUrl(lang: Lang, shop?: string) {
  const message =
    lang === 'fr'
      ? shop
        ? `Bonjour, je souhaite lancer un jeu Win & Win pour ${shop}.`
        : 'Bonjour, je souhaite plus d’informations sur Win & Win.'
      : shop
        ? `Hi, I would like to launch a Win & Win game for ${shop}.`
        : 'Hi, I would like more information about Win & Win.'
  return `https://wa.me/${WHATSAPP_NUMBER_E164}?text=${encodeURIComponent(message)}`
}
