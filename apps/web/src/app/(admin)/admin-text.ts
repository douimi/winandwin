// Text shared by every admin page: shell, notifications, plans, business types.
// Each page keeps its own strings in the text.ts next to it.

export type Lang = 'fr' | 'en'

const fr = {
  overview: 'Aperçu',
  merchants: 'Commerces',
  pending: 'Inscriptions',
  contacts: 'Demandes',
  settings: 'Réglages',
  admin: 'Administration',
  backToDashboard: 'Espace commerce',
  signOut: 'Se déconnecter',
  menu: 'Menu',
  close: 'Fermer',
  mainNav: 'Navigation principale',
  skip: 'Aller au contenu',

  refresh: 'Actualiser',
  cancel: 'Annuler',
  saving: 'Enregistrement…',
  actionFailed: 'L’action n’a pas abouti. Vérifiez votre connexion, puis réessayez.',

  notifications: 'À traiter',
  nothingToDo: 'Rien à traiter pour le moment.',
  pendingOne: 'inscription à valider',
  pendingMany: 'inscriptions à valider',
  contactOne: 'nouvelle demande de contact',
  contactMany: 'nouvelles demandes de contact',

  unlimited: 'Illimité',
  tiers: { free: 'Gratuit', starter: 'Starter', pro: 'Pro', enterprise: 'Entreprise' } as Record<string, string>,
  categories: {
    restaurant: 'Restaurant',
    cafe: 'Café',
    bar: 'Bar',
    retail: 'Boutique',
    salon: 'Salon',
    gym: 'Salle de sport',
    entertainment: 'Loisirs',
    hotel: 'Hôtel',
    other: 'Autre',
  } as Record<string, string>,
}

export type AdminText = typeof fr

const en: AdminText = {
  overview: 'Overview',
  merchants: 'Shops',
  pending: 'Sign-ups',
  contacts: 'Requests',
  settings: 'Settings',
  admin: 'Administration',
  backToDashboard: 'Shop dashboard',
  signOut: 'Sign out',
  menu: 'Menu',
  close: 'Close',
  mainNav: 'Main navigation',
  skip: 'Skip to content',

  refresh: 'Refresh',
  cancel: 'Cancel',
  saving: 'Saving…',
  actionFailed: 'That did not go through. Check your connection, then try again.',

  notifications: 'To do',
  nothingToDo: 'Nothing to do right now.',
  pendingOne: 'sign-up to approve',
  pendingMany: 'sign-ups to approve',
  contactOne: 'new contact request',
  contactMany: 'new contact requests',

  unlimited: 'Unlimited',
  tiers: { free: 'Free', starter: 'Starter', pro: 'Pro', enterprise: 'Enterprise' },
  categories: {
    restaurant: 'Restaurant',
    cafe: 'Café',
    bar: 'Bar',
    retail: 'Shop',
    salon: 'Salon',
    gym: 'Gym',
    entertainment: 'Entertainment',
    hotel: 'Hotel',
    other: 'Other',
  },
}

export const ADMIN_TEXT: Record<Lang, AdminText> = { fr, en }
