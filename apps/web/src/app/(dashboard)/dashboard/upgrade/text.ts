import type { Lang } from '@/lib/i18n/app-text'
import type { Tier } from './plans'

const fr = {
  title: 'Votre plan',
  description: 'Où vous en êtes ce mois-ci, et ce que chaque plan permet.',
  names: { free: 'Gratuit', starter: 'Starter', pro: 'Pro', enterprise: 'Entreprise' } as Record<Tier, string>,
  who: {
    free: 'Pour essayer.',
    starter: 'Pour un commerce qui démarre.',
    pro: 'Pour jouer sur plusieurs jeux et suivre les résultats.',
    enterprise: 'Pour les chaînes et les besoins particuliers.',
  } as Record<Tier, string>,
  perMonth: '/ mois',
  custom: 'Sur devis',

  current: 'Votre plan actuel',
  usage: 'Parties jouées ce mois-ci',
  usageOf: (played: string, limit: string) => `${played} sur ${limit}`,
  usageUnlimited: (played: string) => `${played}, sans limite`,
  usageError: 'Impossible de lire votre consommation pour le moment.',
  renews: (month: string) => `Le compteur repart à zéro le 1er ${month}.`,
  states: {
    ok: 'Votre plan couvre votre activité.',
    near: 'Vous approchez de la limite. Une fois atteinte, le jeu se met en pause jusqu’au mois suivant.',
    projected: (plays: string) => `À ce rythme, vous finirez le mois vers ${plays} parties, au-dessus de votre limite.`,
    over: 'Limite atteinte : vos clients ne peuvent plus jouer jusqu’au mois prochain.',
  },

  compare: 'Comparer les plans',
  feature: 'Ce qui est inclus',
  yes: 'Inclus',
  no: 'Non inclus',
  isCurrent: 'Plan actuel',
  request: (name: string) => `Demander le plan ${name}`,
  noPayment: 'Aucun paiement en ligne : nous vous contactons pour mettre le plan en place avec vous.',
  pickPlan: 'Plan affiché',

  formTitle: (name: string) => `Demander le plan ${name}`,
  formFrom: 'Aujourd’hui',
  formTo: 'Demandé',
  message: 'Votre message (facultatif)',
  messageHelp: 'Vos besoins, votre nombre de clients, vos questions.',
  send: 'Envoyer la demande',
  sending: 'Envoi…',
  cancel: 'Annuler',
  close: 'Fermer',
  error: 'La demande n’est pas partie. Vérifiez votre connexion et réessayez.',
  sentTitle: 'Demande envoyée',
  sentBody: (name: string) => `Nous vous contactons sous 24 heures pour mettre en place le plan ${name}.`,
  back: 'Retour aux plans',
}

export type UpgradeText = typeof fr

const en: UpgradeText = {
  title: 'Your plan',
  description: 'Where you stand this month, and what each plan allows.',
  names: { free: 'Free', starter: 'Starter', pro: 'Pro', enterprise: 'Enterprise' },
  who: {
    free: 'To try it out.',
    starter: 'For a business getting started.',
    pro: 'To run several games and follow results.',
    enterprise: 'For chains and special needs.',
  },
  perMonth: '/ month',
  custom: 'On request',

  current: 'Your current plan',
  usage: 'Plays this month',
  usageOf: (played, limit) => `${played} of ${limit}`,
  usageUnlimited: (played) => `${played}, no limit`,
  usageError: 'Your usage cannot be read right now.',
  renews: (month) => `The count starts again on 1 ${month}.`,
  states: {
    ok: 'Your plan covers your activity.',
    near: 'You are close to the limit. Once reached, the game pauses until the next month.',
    projected: (plays) => `At this pace you will end the month around ${plays} plays, above your limit.`,
    over: 'Limit reached: your customers cannot play until next month.',
  },

  compare: 'Compare plans',
  feature: 'What is included',
  yes: 'Included',
  no: 'Not included',
  isCurrent: 'Current plan',
  request: (name) => `Request the ${name} plan`,
  noPayment: 'No online payment: we contact you to set the plan up together.',
  pickPlan: 'Plan shown',

  formTitle: (name) => `Request the ${name} plan`,
  formFrom: 'Today',
  formTo: 'Requested',
  message: 'Your message (optional)',
  messageHelp: 'Your needs, how many customers you have, your questions.',
  send: 'Send the request',
  sending: 'Sending…',
  cancel: 'Cancel',
  close: 'Close',
  error: 'The request was not sent. Check your connection and try again.',
  sentTitle: 'Request sent',
  sentBody: (name) => `We will contact you within 24 hours to set up the ${name} plan.`,
  back: 'Back to plans',
}

export const UPGRADE_TEXT: Record<Lang, UpgradeText> = { fr, en }
