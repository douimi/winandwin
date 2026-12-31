const fr = {
  titleLive: 'Votre jeu est en ligne',
  titleManyLive: (n: number) => `${n} jeux sont en ligne`,
  titleNoneLive: 'Aucun jeu n’est en ligne',
  titleNoGame: 'Bienvenue',
  introLive: (name: string) => `Votre QR code principal ouvre « ${name} ».`,
  introNoneLive: 'Vos QR codes ne mènent à aucun jeu. Mettez-en un en ligne pour que vos clients puissent jouer.',
  introNoGame: 'Encore quelques étapes et vos clients pourront jouer.',
  introWaiting: 'Encore quelques étapes avant votre premier joueur.',
  redeem: 'Valider un coupon',
  chooseGame: 'Choisir un jeu à mettre en ligne',

  offline: 'Vos données n’ont pas pu être chargées',
  offlineBody: 'Votre jeu continue de fonctionner pour vos clients. Vérifiez votre connexion, puis réessayez.',
  retry: 'Réessayer',
  noShop: 'Aucun commerce sur ce compte',
  noShopBody: 'Ce compte sert à administrer la plateforme.',
  openAdmin: 'Ouvrir l’administration',

  figures: 'Vos chiffres',
  today: 'clients aujourd’hui',
  todayOne: 'client aujourd’hui',
  since: 'Depuis le début',
  plays: 'Parties jouées',
  actions: 'Avis, abonnements et autres actions',
  redeemed: 'Coupons utilisés chez vous',
  allStats: 'Voir les statistiques',

  week: 'Parties des 7 derniers jours',
  weekEmpty: 'Aucune partie ces 7 derniers jours.',
  weekError: 'Le détail de la semaine n’a pas pu être chargé.',

  quota: 'Parties ce mois-ci',
  quotaOf: (limit: string) => `sur ${limit} incluses dans votre plan`,
  quotaUnlimited: 'Illimitées dans votre plan',
  quotaHigh: (n: number) => `Vous avez utilisé ${n} % de vos parties.`,
  quotaFull: 'Vous avez utilisé toutes vos parties. Vos clients ne peuvent plus jouer ce mois-ci.',
  seePlans: 'Voir les plans',

  mainGame: 'Votre QR code principal',
  gamePlays: 'parties',
  gameWins: 'gains',
  gamePrizes: 'lots en jeu',
  edit: 'Modifier le jeu',

  guide: 'Pour bien démarrer',
  guideCount: (done: number, total: number) => `${done} sur ${total}`,
  steps: {
    create: { title: 'Créer votre jeu', body: 'Choisissez une roue, une machine à sous ou une boîte mystère, et vos lots.', cta: 'Créer mon jeu' },
    live: { title: 'Le mettre en ligne', body: 'Tant qu’il est en brouillon, vos clients ne le voient pas.', cta: 'Mettre en ligne' },
    actions: { title: 'Choisir ce que vous demandez', body: 'Un avis Google, un abonnement Instagram : l’action à faire avant de jouer.', cta: 'Choisir les actions' },
    place: { title: 'Poser le QR code chez vous', body: 'Imprimez les cartes de table. Placez-les sur les tables ou près de la caisse.', cta: 'Imprimer la carte', done: 'C’est posé' },
    play: { title: 'Accueillir votre premier joueur', body: 'Essayez avec votre propre téléphone : scannez, faites l’action, jouez.', cta: 'Ouvrir le jeu' },
  },
  done: 'Fait',
}

export type HomeText = typeof fr

const en: HomeText = {
  titleLive: 'Your game is live',
  titleManyLive: (n) => `${n} games are live`,
  titleNoneLive: 'No game is live',
  titleNoGame: 'Welcome',
  introLive: (name) => `Your main QR code opens “${name}”.`,
  introNoneLive: 'Your QR codes do not lead to a game. Put one live so your customers can play.',
  introNoGame: 'A few more steps and your customers can play.',
  introWaiting: 'A few more steps before your first player.',
  redeem: 'Redeem a coupon',
  chooseGame: 'Choose a game to put live',

  offline: 'Your data could not be loaded',
  offlineBody: 'Your game still works for your customers. Check your connection, then try again.',
  retry: 'Try again',
  noShop: 'No shop on this account',
  noShopBody: 'This account is used to run the platform.',
  openAdmin: 'Open administration',

  figures: 'Your figures',
  today: 'customers today',
  todayOne: 'customer today',
  since: 'Since the start',
  plays: 'Games played',
  actions: 'Reviews, follows and other actions',
  redeemed: 'Coupons used in your shop',
  allStats: 'See statistics',

  week: 'Plays over the last 7 days',
  weekEmpty: 'No plays in the last 7 days.',
  weekError: 'The week’s details could not be loaded.',

  quota: 'Plays this month',
  quotaOf: (limit) => `of ${limit} included in your plan`,
  quotaUnlimited: 'Unlimited on your plan',
  quotaHigh: (n) => `You have used ${n}% of your plays.`,
  quotaFull: 'You have used all your plays. Your customers cannot play again this month.',
  seePlans: 'See plans',

  mainGame: 'Your main QR code',
  gamePlays: 'plays',
  gameWins: 'wins',
  gamePrizes: 'prizes to win',
  edit: 'Edit the game',

  guide: 'Getting started',
  guideCount: (done, total) => `${done} of ${total}`,
  steps: {
    create: { title: 'Create your game', body: 'Pick a wheel, a slot machine or a mystery box, and your prizes.', cta: 'Create my game' },
    live: { title: 'Put it live', body: 'While it is a draft, your customers cannot see it.', cta: 'Put it live' },
    actions: { title: 'Choose what you ask for', body: 'A Google review, an Instagram follow: the action to do before playing.', cta: 'Choose the actions' },
    place: { title: 'Place the QR code in your shop', body: 'Print the table cards. Put them on the tables or by the till.', cta: 'Print the card', done: 'It is in place' },
    play: { title: 'Welcome your first player', body: 'Try it with your own phone: scan, do the action, play.', cta: 'Open the game' },
  },
  done: 'Done',
}

export const HOME_TEXT = { fr, en }

export function formatNumber(value: number, lang: 'fr' | 'en'): string {
  return value.toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-GB')
}
