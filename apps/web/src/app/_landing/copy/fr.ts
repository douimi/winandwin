export const fr = {
  meta: {
    title: 'Win & Win : jeux à QR code pour cafés, restaurants et salons',
    description:
      'Vos clients scannent un QR code, vous suivent ou laissent leur email, puis jouent pour gagner un coupon à utiliser chez vous. Essai gratuit de 14 jours, puis dès 299 MAD par mois.',
    cityTitle: (city: string) => `Jeux à QR code pour commerces à ${city} | Win & Win`,
    cityHeading: (city: string) => `Le jeu à QR code pour les commerces à ${city}`,
  },

  nav: {
    skip: 'Aller au contenu',
    how: 'Comment ça marche',
    games: 'Jeux',
    dashboard: 'Tableau de bord',
    plans: 'Tarifs',
    contact: 'Contact',
    menu: 'Menu',
    signIn: 'Connexion',
    signUp: 'Créer un compte',
    account: 'Mon tableau de bord',
    language: 'Langue',
  },

  whatsApp: 'Démarrer sur WhatsApp',

  hero: {
    title: 'Le jeu à QR code pour cafés, restaurants et salons',
    lead: 'Le client scanne, vous suit sur Instagram ou laisse son email, puis joue. S’il gagne, il revient avec son coupon.',
    fact: '14 jours d’essai gratuit, sans carte bancaire. Puis dès 299 MAD par mois.',
    tryLabel: 'Écrivez le nom de votre commerce',
    tryPlaceholder: 'Ex. Café Lina',
    tryButton: 'Voir mon jeu',
    tradeLabel: 'Votre activité',
  },

  play: {
    title: 'Tentez votre chance',
    spin: 'Tourner la roue',
    pull: 'Lancer les rouleaux',
    pick: 'Choisissez une boîte',
    box: 'Ouvrir la boîte',
    again: 'Rejouer',
    retry: 'Retentez',
    won: 'Gagné !',
    code: 'Code',
    validUntil: 'Valable jusqu’au',
    wonNote: 'Votre client reçoit ce coupon par email.',
    wonAt: 'chez',
    game: 'Le jeu de',
  },

  how: {
    title: 'Comment se passe une partie',
    tentScan: 'Scannez ce code avec votre téléphone : votre jeu s’ouvre dessus.',
    tentPhone: 'Le QR code à poser sur vos tables, à votre nom.',
    tentTitle: 'Scannez et jouez',
    tentPrize: 'À gagner :',
    steps: [
      {
        title: 'Le client scanne',
        text: 'Le QR code est sur la table, la vitrine ou l’addition. Le jeu s’ouvre dans son navigateur, sans application.',
      },
      {
        title: 'Il fait l’action que vous demandez',
        text: 'Abonnement Instagram ou TikTok, email, groupe WhatsApp : c’est vous qui choisissez.',
      },
      {
        title: 'Il joue',
        text: 'Vous avez réglé les cadeaux et les chances de gagner. Le jeu fait le reste.',
      },
      {
        title: 'Il revient avec son coupon',
        text: 'Votre équipe scanne le coupon et entre le code PIN. Il ne sert qu’une fois.',
      },
    ],
  },

  games: {
    title: 'Trois jeux à essayer ici',
    lead: 'Dans votre jeu, vous décidez des cadeaux et des chances de gagner. Ici, on gagne à chaque fois.',
    wheel: { name: 'La roue', text: 'Le client voit tous les cadeaux avant de tourner.' },
    slots: { name: 'La machine à sous', text: 'Trois symboles identiques et le cadeau est à lui.' },
    box: { name: 'La boîte mystère', text: 'Il choisit une boîte et découvre son cadeau.' },
  },

  dashboard: {
    title: 'Vos parties et vos coupons sur un écran',
    lead: 'Voici le tableau de bord avec des chiffres d’exemple. Les vôtres arrivent dès la première partie.',
    frame: 'Aperçu du tableau de bord avec des chiffres d’exemple',
    kpis: [
      { label: 'Joueurs', value: '38' },
      { label: 'Parties jouées', value: '52' },
      { label: 'Actions faites', value: '47' },
      { label: 'Coupons utilisés', value: '9' },
    ],
    week: 'Parties des 7 derniers jours',
    days: ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'],
    coupons: 'Derniers coupons',
    active: 'À utiliser',
    redeemed: 'Utilisé',
    justNow: 'Vous, à l’instant',
    facts: [
      {
        title: 'Coupons',
        text: 'Pour chaque cadeau : durée de validité, délai avant utilisation et jusqu’à trois conditions.',
      },
      {
        title: 'Nombre de cadeaux',
        text: 'Un maximum de gagnants par jour et au total, cadeau par cadeau.',
      },
      {
        title: 'Un QR code par jeu',
        text: 'Changez le jeu affiché par votre QR code principal sans rien réimprimer.',
      },
      {
        title: 'Délai entre deux parties',
        text: 'Vous fixez le temps d’attente avant qu’un même téléphone puisse regagner.',
      },
      {
        title: 'Quatre langues',
        text: 'Le jeu s’affiche en français, anglais, espagnol ou arabe, selon votre réglage.',
      },
      {
        title: 'Votre ambiance',
        text: 'Quatre ambiances prêtes à l’emploi, ou vos propres couleurs avec le plan Pro.',
      },
    ],
  },

  plans: {
    title: 'Tarifs',
    lead: 'Chaque plan commence par 14 jours gratuits, sans carte bancaire et sans engagement.',
    billing: 'Facturation',
    monthly: 'Par mois',
    annual: 'Par an, -20 %',
    perMonth: 'MAD par mois',
    billedYearly: 'facturé une fois par an',
    custom: 'Sur mesure',
    customNote: 'prix selon vos besoins',
    items: [
      {
        name: 'Starter',
        audience: 'Pour un premier jeu',
        monthly: 299,
        features: [
          '2 000 parties par mois',
          '1 jeu actif',
          '10 cadeaux par jeu',
          'Tous les types d’actions',
          'Coupons par email',
          'Statistiques de base',
        ],
        cta: 'Choisir Starter',
      },
      {
        name: 'Pro',
        audience: 'Pour plusieurs jeux et plus de clients',
        monthly: 599,
        features: [
          '20 000 parties par mois',
          '3 jeux actifs',
          'Cadeaux illimités par jeu',
          'Tous les types d’actions',
          'Vos couleurs et export CSV',
          'Statistiques complètes',
          'Support WhatsApp prioritaire',
        ],
        cta: 'Choisir Pro',
      },
      {
        name: 'Enterprise',
        audience: 'Pour les gros volumes',
        monthly: null as number | null,
        features: [
          'Parties illimitées',
          'Jeux illimités',
          'Interlocuteur dédié',
          'Intégrations sur mesure',
          'Support prioritaire',
        ],
        cta: 'Demander un prix',
      },
    ],
    message: (plan: string) => `Je voudrais commencer avec le plan ${plan}.`,
  },

  faq: {
    title: 'Questions fréquentes',
    items: [
      {
        q: 'Faut-il télécharger une application ?',
        a: 'Non. Le client scanne le QR code et joue dans le navigateur de son téléphone. De votre côté, le tableau de bord s’ouvre aussi dans un navigateur.',
      },
      {
        q: 'Comment se passe la mise en place ?',
        a: 'Vous créez votre compte, vous choisissez un jeu, vous ajoutez vos cadeaux, puis vous téléchargez le QR code à imprimer (PNG ou SVG). Si vous préférez être accompagné, écrivez-nous sur WhatsApp.',
      },
      {
        q: 'Et les avis Google ?',
        a: 'Google interdit d’offrir un avantage en échange d’un avis. Le jeu propose donc votre page Google une fois la partie finie, à tous les clients, gagnants ou non. C’est facultatif et sans effet sur les gains.',
      },
      {
        q: 'Un client peut-il rejouer autant qu’il veut ?',
        a: 'Non. Chaque téléphone est reconnu par une empreinte technique, et un gagnant doit attendre avant de regagner : 24 heures par défaut, à régler selon vos besoins. Une fois toutes vos actions faites, il peut revenir jouer sans action après ce délai. Avec un autre téléphone, une même personne peut rejouer.',
      },
      {
        q: 'Puis-je limiter le nombre de gagnants ?',
        a: 'Oui. Vous fixez pour chaque cadeau un maximum par jour et un maximum au total. Une fois atteint, ce cadeau n’est plus distribué.',
      },
      {
        q: 'Comment le client récupère-t-il son cadeau ?',
        a: 'Il montre le coupon reçu par email. Votre équipe scanne le QR code du coupon et entre votre code PIN : le coupon est marqué comme utilisé et ne peut pas resservir.',
      },
      {
        q: 'Puis-je changer les cadeaux en cours de route ?',
        a: 'Oui, à tout moment depuis votre tableau de bord. Les coupons déjà gagnés restent valables.',
      },
      {
        q: 'Que se passe-t-il si j’atteins ma limite de parties ?',
        a: 'Le jeu s’arrête jusqu’au début du mois suivant, ou jusqu’à ce que vous changiez de plan. Votre tableau de bord affiche les parties déjà utilisées dans le mois.',
      },
      {
        q: 'Puis-je changer de plan ou arrêter ?',
        a: 'Oui, quand vous voulez, en nous écrivant sur WhatsApp. Il n’y a ni engagement de durée ni frais de résiliation.',
      },
      {
        q: 'Les prix incluent-ils la TVA ?',
        a: 'Oui, TVA de 20 % incluse, marocaine ou française selon votre pays de facturation.',
      },
    ],
  },

  contact: {
    title: 'Lancez votre premier jeu',
    lead: 'Écrivez-nous sur WhatsApp ou laissez vos coordonnées. On vous répond sous 24 heures.',
    based: 'Win & Win, Casablanca, Maroc',
    business: 'Nom du commerce',
    name: 'Votre nom',
    email: 'Email',
    phone: 'Téléphone',
    type: 'Type d’activité',
    typeChoose: 'Choisissez',
    types: {
      restaurant: 'Restaurant',
      cafe: 'Café',
      bar: 'Bar',
      retail: 'Boutique',
      salon: 'Salon',
      gym: 'Salle de sport',
      hotel: 'Hôtel',
      riad: 'Riad',
      other: 'Autre',
    },
    message: 'Message',
    optional: 'facultatif',
    send: 'Envoyer ma demande',
    sending: 'Envoi en cours',
    sentTitle: 'Votre demande est envoyée',
    sentText: 'On vous répond sous 24 heures. Pour aller plus vite, écrivez-nous sur WhatsApp.',
    error: 'La demande n’est pas partie. Réessayez, ou écrivez-nous sur WhatsApp.',
  },

  footer: {
    line: 'Jeux à QR code pour commerces, faits à Casablanca.',
    cities: 'Villes',
    site: 'Le site',
    legal: 'Informations légales',
    terms: 'Conditions générales',
    privacy: 'Politique de confidentialité',
    confidentiality: 'Notice de confidentialité',
  },

  legal: {
    updated: 'Dernière mise à jour :',
    contents: 'Sommaire',
  },
}
