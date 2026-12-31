const fr = {
  home: 'Win & Win, retour à l’accueil',
  language: 'Langue',
  email: 'Email',
  emailPlaceholder: 'vous@exemple.com',
  password: 'Mot de passe',
  showPassword: 'Afficher le mot de passe',
  hidePassword: 'Masquer le mot de passe',
  google: 'Continuer avec Google',
  googleBusy: 'Ouverture de Google…',
  googleError: 'La connexion avec Google n’a pas abouti. Réessayez.',
  or: 'ou avec votre email',

  signInTitle: 'Connexion',
  signInIntro: 'Retrouvez vos jeux, vos coupons et vos joueurs.',
  signIn: 'Se connecter',
  signingIn: 'Connexion…',
  forgot: 'Mot de passe oublié ? Écrivez-nous',
  noAccount: 'Pas encore de compte ?',
  createAccount: 'Créer un compte',
  pendingTitle: 'Votre compte est en cours de validation',
  pendingBody: 'Votre inscription est bien enregistrée. Notre équipe vous contacte pour ouvrir votre espace.',

  signUpTitle: 'Créer votre compte',
  signUpIntro: 'Ensuite, vous choisissez votre jeu et vos lots.',
  signUpReviewed: 'Notre équipe valide chaque compte avant l’ouverture et vous contacte.',
  yourName: 'Votre nom',
  passwordHelp: '8 caractères minimum',
  business: 'Nom de votre commerce',
  businessPlaceholder: 'Café des Arts',
  category: 'Votre activité',
  signUp: 'Créer mon compte',
  signingUp: 'Création…',
  haveAccount: 'Déjà un compte ?',
  previewTitle: 'Votre jeu prend forme',
  previewBody: 'Écrivez le nom de votre commerce et choisissez votre activité. Puis jouez.',
  previewShop: 'Votre commerce',

  createdTitle: 'Votre compte est créé',
  createdBody: 'Notre équipe examine votre inscription et vous contacte pour ouvrir votre espace. Vous n’avez rien d’autre à faire.',
  createdEmail: 'Nous vous écrirons à',
  backHome: 'Retour à l’accueil',

  onboardingTitle: (name: string) => (name ? `Bienvenue, ${name}` : 'Bienvenue'),
  onboardingIntro: 'Dites-nous quel est votre commerce, et votre espace est prêt.',
  onboardingSubmit: 'Ouvrir mon espace',
  onboardingBusy: 'Préparation…',

  errors: {
    INVALID_EMAIL_OR_PASSWORD: 'Email ou mot de passe incorrect.',
    INVALID_EMAIL: 'Cette adresse email n’est pas valide.',
    PASSWORD_TOO_SHORT: 'Le mot de passe doit contenir au moins 8 caractères.',
    PASSWORD_TOO_LONG: 'Ce mot de passe est trop long.',
    USER_ALREADY_EXISTS: 'Un compte existe déjà avec cet email. Connectez-vous.',
    USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: 'Un compte existe déjà avec cet email. Connectez-vous.',
  } as Record<string, string>,
  tooManyTries: 'Trop d’essais. Attendez une minute, puis réessayez.',
  errorOther: 'L’opération n’a pas abouti. Vérifiez votre connexion et réessayez.',
}

export type AuthText = typeof fr

const en: AuthText = {
  home: 'Win & Win, back to the home page',
  language: 'Language',
  email: 'Email',
  emailPlaceholder: 'you@example.com',
  password: 'Password',
  showPassword: 'Show password',
  hidePassword: 'Hide password',
  google: 'Continue with Google',
  googleBusy: 'Opening Google…',
  googleError: 'Signing in with Google did not work. Try again.',
  or: 'or with your email',

  signInTitle: 'Sign in',
  signInIntro: 'Your games, coupons and players are waiting for you.',
  signIn: 'Sign in',
  signingIn: 'Signing in…',
  forgot: 'Forgot your password? Write to us',
  noAccount: 'No account yet?',
  createAccount: 'Create an account',
  pendingTitle: 'Your account is being reviewed',
  pendingBody: 'We have your sign-up. Our team will contact you to open your account.',

  signUpTitle: 'Create your account',
  signUpIntro: 'Next, you choose your game and your prizes.',
  signUpReviewed: 'Our team checks every account before opening it, and contacts you.',
  yourName: 'Your name',
  passwordHelp: 'At least 8 characters',
  business: 'Your shop’s name',
  businessPlaceholder: 'Arts Café',
  category: 'Your trade',
  signUp: 'Create my account',
  signingUp: 'Creating…',
  haveAccount: 'Already have an account?',
  previewTitle: 'Your game takes shape',
  previewBody: 'Type your shop’s name and pick your trade. Then play.',
  previewShop: 'Your shop',

  createdTitle: 'Your account is created',
  createdBody: 'Our team is reviewing your sign-up and will contact you to open your account. There is nothing else to do.',
  createdEmail: 'We will write to you at',
  backHome: 'Back to the home page',

  onboardingTitle: (name) => (name ? `Welcome, ${name}` : 'Welcome'),
  onboardingIntro: 'Tell us about your shop and your account is ready.',
  onboardingSubmit: 'Open my account',
  onboardingBusy: 'Getting ready…',

  errors: {
    INVALID_EMAIL_OR_PASSWORD: 'Wrong email or password.',
    INVALID_EMAIL: 'This email address is not valid.',
    PASSWORD_TOO_SHORT: 'The password needs at least 8 characters.',
    PASSWORD_TOO_LONG: 'This password is too long.',
    USER_ALREADY_EXISTS: 'An account already uses this email. Sign in instead.',
    USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: 'An account already uses this email. Sign in instead.',
  },
  tooManyTries: 'Too many tries. Wait a minute, then try again.',
  errorOther: 'That did not work. Check your connection and try again.',
}

export const AUTH_TEXT = { fr, en }

/** better-auth answers in English: say it in the visitor's language instead. */
export function authErrorText(error: { code?: string; status?: number }, t: AuthText): string {
  if (error.status === 429) return t.tooManyTries
  return (error.code && t.errors[error.code]) || t.errorOther
}
