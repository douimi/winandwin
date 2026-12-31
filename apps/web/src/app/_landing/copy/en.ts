import type { Copy } from '.'

export const en: Copy = {
  meta: {
    title: 'Win & Win: QR code games for cafés, restaurants and salons',
    description:
      'Your customers scan a QR code, follow you or leave their email, then play to win a coupon they use at your shop. Free for 14 days, then from 299 MAD a month.',
    cityTitle: (city) => `QR code games for shops in ${city} | Win & Win`,
    cityHeading: (city) => `The QR code game for shops in ${city}`,
  },

  nav: {
    skip: 'Skip to content',
    how: 'How it works',
    games: 'Games',
    dashboard: 'Dashboard',
    plans: 'Pricing',
    contact: 'Contact',
    menu: 'Menu',
    signIn: 'Sign in',
    signUp: 'Create an account',
    account: 'My dashboard',
    language: 'Language',
  },

  whatsApp: 'Start on WhatsApp',

  hero: {
    title: 'The QR code game for cafés, restaurants and salons',
    lead: 'Customers scan, follow you on Instagram or leave their email, then play. If they win, they come back with their coupon.',
    fact: 'Free for 14 days, no card needed. Then from 299 MAD a month.',
    tryLabel: 'Type the name of your shop',
    tryPlaceholder: 'E.g. Café Lina',
    tryButton: 'See my game',
    tradeLabel: 'Your business',
  },

  play: {
    title: 'Try your luck',
    spin: 'Spin the wheel',
    pull: 'Spin the reels',
    pick: 'Pick a box',
    box: 'Open box',
    again: 'Play again',
    retry: 'Try again',
    won: 'You won!',
    code: 'Code',
    validUntil: 'Valid until',
    wonNote: 'Your customer gets this coupon by email.',
    wonAt: 'at',
    game: 'The game of',
  },

  how: {
    title: 'How a game goes',
    tentScan: 'Scan this code with your phone: your game opens on it.',
    tentPhone: 'The QR code for your tables, with your name on it.',
    tentTitle: 'Scan and play',
    tentPrize: 'To win:',
    steps: [
      {
        title: 'The customer scans',
        text: 'The QR code is on the table, the window or the bill. The game opens in their browser, with no app.',
      },
      {
        title: 'They do what you ask',
        text: 'Instagram or TikTok follow, email, WhatsApp group: you choose.',
      },
      { title: 'They play', text: 'You have set the prizes and the odds. The game does the rest.' },
      {
        title: 'They come back with a coupon',
        text: 'Your staff scan the coupon and enter the PIN. It works only once.',
      },
    ],
  },

  games: {
    title: 'Three games to try here',
    lead: 'In your own game you decide the prizes and the odds. Here, every play wins.',
    wheel: { name: 'The wheel', text: 'Customers see every prize before they spin.' },
    slots: { name: 'The slot machine', text: 'Three matching symbols and the prize is theirs.' },
    box: { name: 'The mystery box', text: 'They pick a box and find their prize inside.' },
  },

  dashboard: {
    title: 'Your plays and coupons on one screen',
    lead: 'Here is the dashboard with example figures. Yours arrive with the first play.',
    frame: 'Preview of the dashboard with example figures',
    kpis: [
      { label: 'Players', value: '38' },
      { label: 'Games played', value: '52' },
      { label: 'Actions done', value: '47' },
      { label: 'Coupons used', value: '9' },
    ],
    week: 'Plays over the last 7 days',
    days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    coupons: 'Latest coupons',
    active: 'To use',
    redeemed: 'Used',
    justNow: 'You, just now',
    facts: [
      {
        title: 'Coupons',
        text: 'For each prize: how long it lasts, when it can first be used, and up to three conditions.',
      },
      { title: 'Number of prizes', text: 'A daily and a total limit on winners, prize by prize.' },
      {
        title: 'One QR code per game',
        text: 'Change the game behind your main QR code without printing anything again.',
      },
      {
        title: 'Time between plays',
        text: 'You set how long the same phone waits before it can win again.',
      },
      {
        title: 'Four languages',
        text: 'The game shows in French, English, Spanish or Arabic, as you set it.',
      },
      { title: 'Your look', text: 'Four ready-made looks, or your own colours on the Pro plan.' },
    ],
  },

  plans: {
    title: 'Pricing',
    lead: 'Every plan starts with 14 free days, with no card and no commitment.',
    billing: 'Billing',
    monthly: 'Monthly',
    annual: 'Yearly, -20%',
    perMonth: 'MAD a month',
    billedYearly: 'billed once a year',
    custom: 'Custom',
    customNote: 'priced to your needs',
    items: [
      {
        name: 'Starter',
        audience: 'For a first game',
        monthly: 299,
        features: [
          '2,000 plays a month',
          '1 active game',
          '10 prizes per game',
          'Every type of action',
          'Coupons by email',
          'Basic statistics',
        ],
        cta: 'Choose Starter',
      },
      {
        name: 'Pro',
        audience: 'For several games and more customers',
        monthly: 599,
        features: [
          '20,000 plays a month',
          '3 active games',
          'Unlimited prizes per game',
          'Every type of action',
          'Your colours and CSV export',
          'Full statistics',
          'Priority WhatsApp support',
        ],
        cta: 'Choose Pro',
      },
      {
        name: 'Enterprise',
        audience: 'For high volumes',
        monthly: null,
        features: [
          'Unlimited plays',
          'Unlimited games',
          'A dedicated contact',
          'Custom integrations',
          'Priority support',
        ],
        cta: 'Request a price',
      },
    ],
    message: (plan) => `I would like to start with the ${plan} plan.`,
  },

  faq: {
    title: 'Common questions',
    items: [
      {
        q: 'Is there an app to download?',
        a: 'No. Customers scan the QR code and play in their phone’s browser. Your dashboard opens in a browser too.',
      },
      {
        q: 'What does setup look like?',
        a: 'You create your account, choose a game, add your prizes, then download the QR code to print (PNG or SVG). If you would like help, message us on WhatsApp.',
      },
      {
        q: 'What about Google reviews?',
        a: 'Google forbids giving a benefit in exchange for a review. So the game proposes your Google page once the play is over, to every customer, winner or not. It is optional and has no effect on prizes.',
      },
      {
        q: 'Can a customer play as often as they like?',
        a: 'No. Each phone is recognised by a technical fingerprint, and a winner has to wait before winning again: 24 hours by default, and you can change it. Once they have done all your actions, they can come back and play without one after that wait. With another phone, the same person can play again.',
      },
      {
        q: 'Can I limit the number of winners?',
        a: 'Yes. You set a daily limit and a total limit for each prize. Once it is reached, that prize is no longer given out.',
      },
      {
        q: 'How do customers collect their prize?',
        a: 'They show the coupon they got by email. Your staff scan its QR code and enter your PIN: the coupon is marked as used and cannot be used again.',
      },
      {
        q: 'Can I change the prizes along the way?',
        a: 'Yes, at any time from your dashboard. Coupons already won stay valid.',
      },
      {
        q: 'What happens if I reach my play limit?',
        a: 'The game stops until the start of the next month, or until you change plan. Your dashboard shows how many plays you have used this month.',
      },
      {
        q: 'Can I change plan or stop?',
        a: 'Yes, whenever you like, by messaging us on WhatsApp. There is no minimum term and no cancellation fee.',
      },
      {
        q: 'Do prices include VAT?',
        a: 'Yes, 20% VAT is included, Moroccan or French depending on your billing country.',
      },
    ],
  },

  contact: {
    title: 'Launch your first game',
    lead: 'Message us on WhatsApp or leave your details. We reply within 24 hours.',
    based: 'Win & Win, Casablanca, Morocco',
    business: 'Shop name',
    name: 'Your name',
    email: 'Email',
    phone: 'Phone',
    type: 'Type of business',
    typeChoose: 'Choose one',
    types: {
      restaurant: 'Restaurant',
      cafe: 'Café',
      bar: 'Bar',
      retail: 'Shop',
      salon: 'Salon',
      gym: 'Gym',
      hotel: 'Hotel',
      riad: 'Riad',
      other: 'Other',
    },
    message: 'Message',
    optional: 'optional',
    send: 'Send my request',
    sending: 'Sending',
    sentTitle: 'Your request is sent',
    sentText: 'We reply within 24 hours. For a faster answer, message us on WhatsApp.',
    error: 'Your request did not go through. Try again, or message us on WhatsApp.',
  },

  footer: {
    line: 'QR code games for shops, made in Casablanca.',
    cities: 'Cities',
    site: 'This site',
    legal: 'Legal',
    terms: 'Terms and conditions',
    privacy: 'Privacy policy',
    confidentiality: 'Confidentiality notice',
  },

  legal: {
    updated: 'Last updated:',
    contents: 'On this page',
  },
}
