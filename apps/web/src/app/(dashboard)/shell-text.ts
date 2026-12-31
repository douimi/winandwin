const fr = {
  nav: 'Navigation principale',
  home: 'Accueil',
  games: 'Jeux',
  actions: 'Actions demandées',
  coupons: 'Coupons',
  players: 'Joueurs',
  stats: 'Statistiques',
  settings: 'Réglages',
  more: 'Plus',
  customerPage: 'Voir ma page client',
  plan: (name: string) => `Plan ${name}`,
  changePlan: 'Changer de plan',
  admin: 'Administration',
  signOut: 'Se déconnecter',
  signingOut: 'Déconnexion…',
  language: 'Langue',
  skip: 'Aller au contenu',
}

export type ShellText = typeof fr

const en: ShellText = {
  nav: 'Main navigation',
  home: 'Home',
  games: 'Games',
  actions: 'Requested actions',
  coupons: 'Coupons',
  players: 'Players',
  stats: 'Statistics',
  settings: 'Settings',
  more: 'More',
  customerPage: 'View my customer page',
  plan: (name) => `${name} plan`,
  changePlan: 'Change plan',
  admin: 'Administration',
  signOut: 'Sign out',
  signingOut: 'Signing out…',
  language: 'Language',
  skip: 'Skip to content',
}

export const SHELL_TEXT = { fr, en }
