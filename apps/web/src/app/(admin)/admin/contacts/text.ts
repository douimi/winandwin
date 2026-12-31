const fr = {
  title: 'Demandes de contact',
  description: 'Les commerces qui ont écrit depuis le site, de la première prise de contact à l’inscription.',
  statusLabel: 'Statut',
  statuses: { new: 'À contacter', contacted: 'En discussion', converted: 'Devenus clients', rejected: 'Sans suite' },
  next: { new: 'J’ai pris contact', contacted: 'Devenu client' } as Record<string, string>,
  emptyColumn: 'Aucune demande',
  showMore: 'Afficher les',
  others: 'autres',
  emptyTitle: 'Aucune demande pour le moment',
  emptyBody: 'Les messages envoyés depuis le formulaire du site arrivent ici.',
  mailSubject: 'Votre demande Win & Win',
}

const en: typeof fr = {
  title: 'Contact requests',
  description: 'Businesses that wrote from the website, from first contact to sign-up.',
  statusLabel: 'Status',
  statuses: { new: 'To contact', contacted: 'In discussion', converted: 'Became customers', rejected: 'Closed' },
  next: { new: 'I got in touch', contacted: 'Became a customer' },
  emptyColumn: 'No requests',
  showMore: 'Show the',
  others: 'others',
  emptyTitle: 'No requests yet',
  emptyBody: 'Messages sent from the website form arrive here.',
  mailSubject: 'Your Win & Win request',
}

export type ContactsText = typeof fr
export const CONTACTS_TEXT = { fr, en }
