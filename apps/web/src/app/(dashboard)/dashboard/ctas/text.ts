import type { Lang } from '@/lib/i18n/app-text'

/** `does`: what the customer does. `brings`: what the shop gets. `limit`: what the player page does not do today. */
interface ActionText {
  does: string
  brings: string
  limit?: string
}

interface LinkText {
  label: string
  help: string
}

const fr = {
  title: 'Actions demandées',
  description: 'Ce que vos clients font avant de jouer. Une action par partie, dans l’ordre de cette liste.',
  add: 'Ajouter une action',
  close: 'Fermer',
  cancel: 'Annuler',
  retry: 'Réessayer',
  loadError: 'Impossible de charger vos actions.',
  noMerchant: 'Aucun commerce lié à ce compte',

  emptyTitle: 'Aucune action pour l’instant',
  emptyBody:
    'Sans action, vos clients ne peuvent pas jouer. Commencez par une seule : vous pourrez en ajouter d’autres.',
  noneActive: 'Aucune action n’est active : vos clients ne peuvent pas jouer. Activez-en au moins une.',

  onlyInvitations: 'Vos clients jouent sans rien faire avant. Ajoutez une action, comme Instagram, pour en demander une.',
  afterGame: 'Proposé après la partie',
  afterGameHelp:
    'Tous les clients le voient, gagnants ou non. C’est facultatif et sans effet sur le jeu, comme Google et Tripadvisor l’exigent. Ces clics ne sont pas comptés dans vos statistiques.',
  invitationDoes: 'Une fois la partie finie, le client peut ouvrir votre page pour donner son avis.',
  missingInvitationHelp: 'Sans lien, rien n’est proposé au client.',
  reviewRisk:
    'Google et Tripadvisor interdisent de faire jouer ou gagner en échange d’un avis. Ils peuvent supprimer vos avis ou pénaliser votre fiche.',
  askAfter: 'Le proposer après la partie',
  movedAfter: (name: string) => `${name} : proposé après la partie`,

  sequence: 'Dans l’ordre vu par vos clients',
  sequenceHelp:
    'Un client fait chaque action une seule fois. Ensuite, il rejoue sans action, une fois le délai passé.',
  rulesLink: 'Régler le délai entre deux parties',
  inactive: 'Désactivées',
  orderUnset: 'L’ordre n’est pas encore fixé : vos clients peuvent voir ces actions dans un autre ordre.',
  orderKeep: 'Garder cet ordre',

  position: (name: string, i: number, n: number) => `${name} : position ${i} sur ${n}`,
  moveUp: (name: string) => `Monter ${name}`,
  moveDown: (name: string) => `Descendre ${name}`,
  drag: 'Glisser pour changer l’ordre',
  toggle: (name: string) => `Demander : ${name}`,
  remove: (name: string) => `Supprimer ${name}`,
  removeTitle: (name: string) => `Supprimer « ${name} » ?`,
  removeBody: 'Elle ne sera plus demandée et son lien sera effacé. Pour une pause, désactivez-la plutôt.',
  removeConfirm: 'Supprimer',
  lastTitle: 'Arrêter le jeu pour vos clients ?',
  lastBody: 'C’est votre dernière action active. Sans elle, plus personne ne peut jouer : le jeu demande au moins une action.',
  lastConfirm: 'Désactiver quand même',
  lastKeep: 'La garder active',

  turnedOn: (name: string) => `${name} : activée, en fin de liste`,
  turnedOff: (name: string) => `${name} : désactivée`,
  removed: (name: string) => `${name} : supprimée`,
  added: (name: string) => `${name} : ajoutée`,
  linkSaved: 'Lien enregistré',
  orderSaved: 'Ordre enregistré',
  actionError: 'La modification n’a pas été enregistrée. Réessayez.',

  missingLink: 'Lien manquant',
  missingLinkHelp: 'Sans lien, rien ne s’ouvre : le client confirme et joue directement.',
  edit: 'Modifier',
  save: 'Enregistrer',
  saving: 'Enregistrement…',
  test: 'Tester le lien',
  opens: 'Ouvre',
  linkErrors: {
    empty: 'Ajoutez le lien pour continuer.',
    url: 'Collez une adresse complète, par exemple https://…',
    handle: 'Nom de compte non valide : lettres, chiffres, points et tirets bas seulement.',
  },
  unusualSite: 'Ce lien ne mène pas au site attendu. Testez-le avant de l’enregistrer.',
  reviewNote:
    'Google et Tripadvisor interdisent d’offrir un avantage en échange d’un avis. Il est donc proposé après la partie, sans effet sur les gains.',

  addTitle: 'Quelle action ajouter ?',
  addBack: 'Choisir une autre action',
  addConfirm: 'Ajouter',
  adding: 'Ajout…',
  groups: { reviews: 'Avis en ligne', social: 'Réseaux et partage', direct: 'Contact et visite' },
  allAdded: 'Vous utilisez déjà toutes les actions disponibles.',
  limitReached: (n: number) => `Votre plan permet ${n} actions.`,
  limitUnknown: 'Votre plan ne permet pas d’ajouter une action de plus.',
  seePlans: 'Voir les plans',

  preview: 'Ce que voit votre client',
  previewPlay: (i: number, n: number) => `Partie ${i} sur ${n}`,
  previousPlay: 'Partie précédente',
  nextPlay: 'Partie suivante',
  openPreview: 'Aperçu client',

  links: {
    google_review: {
      label: 'Lien de votre fiche Google',
      help: 'Dans votre fiche d’établissement Google, ouvrez « Demander des avis » et copiez le lien.',
    },
    tripadvisor_review: { label: 'Lien de votre page Tripadvisor', help: 'Copiez l’adresse de votre page.' },
    instagram_follow: { label: 'Votre compte Instagram', help: 'Le nom du compte, ou le lien de votre profil.' },
    tiktok_follow: { label: 'Votre compte TikTok', help: 'Le nom du compte, ou le lien de votre profil.' },
    facebook_like: { label: 'Lien de votre page Facebook', help: 'Copiez l’adresse de votre page.' },
    whatsapp_join: {
      label: 'Lien d’invitation WhatsApp',
      help: 'Dans le groupe ou la chaîne, choisissez « Inviter via un lien ».',
    },
    book_appointment: { label: 'Lien de votre page de réservation', help: 'La page où vos clients choisissent leur créneau.' },
  } as Record<string, LinkText>,

  actions: {
    google_review: { does: 'Le client ouvre votre fiche Google pour laisser un avis.', brings: 'Des avis sur votre fiche Google.' },
    tripadvisor_review: { does: 'Le client ouvre votre page Tripadvisor pour laisser un avis.', brings: 'Des avis visibles par les voyageurs.' },
    instagram_follow: { does: 'Le client ouvre votre profil Instagram et s’abonne.', brings: 'Des abonnés qui voient vos publications.' },
    facebook_like: { does: 'Le client ouvre votre page Facebook et l’aime.', brings: 'Des clients qui suivent votre page.' },
    tiktok_follow: { does: 'Le client ouvre votre compte TikTok et s’abonne.', brings: 'Des abonnés pour vos vidéos.' },
    whatsapp_join: { does: 'Le client rejoint votre groupe ou chaîne WhatsApp.', brings: 'Un canal direct pour vos nouveautés.' },
    refer_friend: { does: 'Le client partage le lien du jeu à un ami.', brings: 'De nouvelles personnes sur votre jeu.' },
    book_appointment: { does: 'Le client ouvre votre page de réservation.', brings: 'Des rendez-vous pris sur place.' },
    email_collect: {
      does: 'Le client saisit son adresse e-mail.',
      brings: 'Des adresses à retrouver dans Joueurs, même quand le client perd.',
    },
    visit_stamp: { does: 'Rien à faire : le client joue directement.', brings: 'Un jeu sans condition, juste pour la visite.' },
    receipt_photo: {
      does: 'Le client prend son ticket de caisse en photo.',
      brings: 'Un rappel que le jeu suit un achat.',
      limit: 'La photo n’est pas envoyée ni vérifiée.',
    },
    survey_feedback: {
      does: 'Le client saisit son adresse e-mail pour donner son avis.',
      brings: 'Une étape rapide, sans quitter le jeu.',
      limit: 'Le client ne peut pas encore écrire son avis dans le jeu.',
    },
  } as Record<string, ActionText>,
}

export type ActionsText = typeof fr

const en: ActionsText = {
  title: 'Requested actions',
  description: 'What customers do before they play. One action per play, in the order of this list.',
  add: 'Add an action',
  close: 'Close',
  cancel: 'Cancel',
  retry: 'Try again',
  loadError: 'Your actions could not be loaded.',
  noMerchant: 'No business linked to this account',

  emptyTitle: 'No action yet',
  onlyInvitations: 'Customers play without doing anything first. Add an action, such as Instagram, to ask for one.',
  afterGame: 'Proposed after the game',
  afterGameHelp:
    'Every customer sees it, winner or not. It is optional and has no effect on the game, as Google and Tripadvisor require. These clicks are not counted in your statistics.',
  invitationDoes: 'Once the game is over, the customer can open your page to give their opinion.',
  missingInvitationHelp: 'Without a link, nothing is proposed to the customer.',
  reviewRisk:
    'Google and Tripadvisor forbid letting people play or win in exchange for a review. They may delete your reviews or penalise your listing.',
  askAfter: 'Propose it after the game',
  movedAfter: (name) => `${name}: proposed after the game`,

  emptyBody: 'Without an action, customers cannot play. Start with just one: you can add others later.',
  noneActive: 'No action is active: your customers cannot play. Turn at least one on.',

  sequence: 'In the order customers see them',
  sequenceHelp: 'A customer does each action only once. After that, they play without one, once the wait is over.',
  rulesLink: 'Set the wait between two plays',
  inactive: 'Turned off',
  orderUnset: 'The order is not set yet: customers may see these actions in a different order.',
  orderKeep: 'Keep this order',

  position: (name, i, n) => `${name}: position ${i} of ${n}`,
  moveUp: (name) => `Move ${name} up`,
  moveDown: (name) => `Move ${name} down`,
  drag: 'Drag to change the order',
  toggle: (name) => `Ask for: ${name}`,
  remove: (name) => `Delete ${name}`,
  removeTitle: (name) => `Delete “${name}”?`,
  removeBody: 'It will no longer be requested and its link will be erased. For a break, turn it off instead.',
  removeConfirm: 'Delete',
  lastTitle: 'Stop the game for your customers?',
  lastBody: 'This is your last active action. Without it nobody can play: the game needs at least one action.',
  lastConfirm: 'Turn it off anyway',
  lastKeep: 'Keep it on',

  turnedOn: (name) => `${name}: turned on, at the end of the list`,
  turnedOff: (name) => `${name}: turned off`,
  removed: (name) => `${name}: deleted`,
  added: (name) => `${name}: added`,
  linkSaved: 'Link saved',
  orderSaved: 'Order saved',
  actionError: 'The change was not saved. Try again.',

  missingLink: 'Link missing',
  missingLinkHelp: 'Without a link nothing opens: the customer confirms and plays right away.',
  edit: 'Edit',
  save: 'Save',
  saving: 'Saving…',
  test: 'Test the link',
  opens: 'Opens',
  linkErrors: {
    empty: 'Add the link to continue.',
    url: 'Paste a full address, for example https://…',
    handle: 'Invalid account name: letters, digits, dots and underscores only.',
  },
  unusualSite: 'This link does not lead to the expected site. Test it before saving.',
  reviewNote:
    'Google and Tripadvisor forbid giving a benefit in exchange for a review. So it is proposed after the game, with no effect on prizes.',

  addTitle: 'Which action do you want to add?',
  addBack: 'Choose another action',
  addConfirm: 'Add',
  adding: 'Adding…',
  groups: { reviews: 'Online reviews', social: 'Social and sharing', direct: 'Contact and visit' },
  allAdded: 'You already use every available action.',
  limitReached: (n) => `Your plan allows ${n} actions.`,
  limitUnknown: 'Your plan does not allow one more action.',
  seePlans: 'See plans',

  preview: 'What your customer sees',
  previewPlay: (i, n) => `Play ${i} of ${n}`,
  previousPlay: 'Previous play',
  nextPlay: 'Next play',
  openPreview: 'Customer view',

  links: {
    google_review: {
      label: 'Link to your Google listing',
      help: 'In your Google Business Profile, open “Ask for reviews” and copy the link.',
    },
    tripadvisor_review: { label: 'Link to your Tripadvisor page', help: 'Copy the address of your page.' },
    instagram_follow: { label: 'Your Instagram account', help: 'The account name, or the link to your profile.' },
    tiktok_follow: { label: 'Your TikTok account', help: 'The account name, or the link to your profile.' },
    facebook_like: { label: 'Link to your Facebook page', help: 'Copy the address of your page.' },
    whatsapp_join: { label: 'WhatsApp invite link', help: 'In the group or channel, choose “Invite via link”.' },
    book_appointment: { label: 'Link to your booking page', help: 'The page where customers pick a time.' },
  },

  actions: {
    google_review: { does: 'The customer opens your Google listing to leave a review.', brings: 'Reviews on your Google listing.' },
    tripadvisor_review: { does: 'The customer opens your Tripadvisor page to leave a review.', brings: 'Reviews travellers can read.' },
    instagram_follow: { does: 'The customer opens your Instagram profile and follows you.', brings: 'Followers who see your posts.' },
    facebook_like: { does: 'The customer opens your Facebook page and likes it.', brings: 'Customers who follow your page.' },
    tiktok_follow: { does: 'The customer opens your TikTok account and follows you.', brings: 'Followers for your videos.' },
    whatsapp_join: { does: 'The customer joins your WhatsApp group or channel.', brings: 'A direct channel for your offers.' },
    refer_friend: { does: 'The customer shares the game link with a friend.', brings: 'New people on your game.' },
    book_appointment: { does: 'The customer opens your booking page.', brings: 'Appointments made on the spot.' },
    email_collect: {
      does: 'The customer types their email address.',
      brings: 'Addresses you find in Players, even when the customer loses.',
    },
    visit_stamp: { does: 'Nothing to do: the customer plays right away.', brings: 'A game with no condition, just for visiting.' },
    receipt_photo: {
      does: 'The customer takes a photo of their receipt.',
      brings: 'A reminder that the game follows a purchase.',
      limit: 'The photo is neither sent nor checked.',
    },
    survey_feedback: {
      does: 'The customer types their email address to give feedback.',
      brings: 'A quick step, without leaving the game.',
      limit: 'Customers cannot write their feedback in the game yet.',
    },
  },
}

export const ACTIONS_TEXT: Record<Lang, ActionsText> = { fr, en }
