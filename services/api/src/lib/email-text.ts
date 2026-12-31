const fr = {
  locale: 'fr-FR',
  couponSubject: (shop: string) => `Votre coupon chez ${shop}`,
  wonAt: (name: string, shop: string) => `Bravo ${name}, vous avez gagné chez ${shop} :`,
  code: 'Code du coupon',
  show: 'Montrez cet email au comptoir pour recevoir votre lot.',
  valid: (from: string, until: string) => `Valable du ${from} au ${until}.`,
  conditions: 'Conditions',
  resetSubject: 'Choisissez un nouveau mot de passe',
  resetTitle: 'Nouveau mot de passe',
  resetBody: 'Vous avez demandé à changer le mot de passe de votre espace Win &amp; Win. Le lien fonctionne pendant 1 heure.',
  resetButton: 'Choisir un mot de passe',
  resetIgnore: 'Vous n’avez rien demandé ? Ignorez cet email, votre mot de passe ne change pas.',
}

const en: typeof fr = {
  locale: 'en-GB',
  couponSubject: (shop) => `Your coupon at ${shop}`,
  wonAt: (name, shop) => `Well done ${name}, you won at ${shop}:`,
  code: 'Coupon code',
  show: 'Show this email at the counter to get your prize.',
  valid: (from, until) => `Valid from ${from} to ${until}.`,
  conditions: 'Conditions',
  resetSubject: 'Choose a new password',
  resetTitle: 'New password',
  resetBody: 'You asked to change the password of your Win &amp; Win account. The link works for 1 hour.',
  resetButton: 'Choose a password',
  resetIgnore: 'You did not ask for this? Ignore this email, your password stays the same.',
}

const es: typeof fr = {
  locale: 'es-ES',
  couponSubject: (shop) => `Tu cupón en ${shop}`,
  wonAt: (name, shop) => `Enhorabuena ${name}, has ganado en ${shop}:`,
  code: 'Código del cupón',
  show: 'Enseña este correo en el mostrador para recibir tu premio.',
  valid: (from, until) => `Válido del ${from} al ${until}.`,
  conditions: 'Condiciones',
  resetSubject: 'Elige una nueva contraseña',
  resetTitle: 'Nueva contraseña',
  resetBody: 'Has pedido cambiar la contraseña de tu cuenta Win &amp; Win. El enlace funciona durante 1 hora.',
  resetButton: 'Elegir una contraseña',
  resetIgnore: '¿No lo has pedido? Ignora este correo, tu contraseña no cambia.',
}

const ar: typeof fr = {
  locale: 'ar-MA',
  couponSubject: (shop) => `قسيمتك لدى ${shop}`,
  wonAt: (name, shop) => `مبروك ${name}، لقد فزت لدى ${shop}:`,
  code: 'رمز القسيمة',
  show: 'أظهر هذه الرسالة عند الصندوق لاستلام جائزتك.',
  valid: (from, until) => `صالحة من ${from} إلى ${until}.`,
  conditions: 'الشروط',
  resetSubject: 'اختر كلمة مرور جديدة',
  resetTitle: 'كلمة مرور جديدة',
  resetBody: 'طلبت تغيير كلمة مرور حسابك في Win &amp; Win. الرابط صالح لمدة ساعة واحدة.',
  resetButton: 'اختيار كلمة مرور',
  resetIgnore: 'لم تطلب ذلك؟ تجاهل هذه الرسالة، كلمة مرورك لن تتغير.',
}

export const EMAIL_TEXT = { fr, en, es, ar }
export type SupportedLanguage = keyof typeof EMAIL_TEXT

export const emailLanguage = (language: string): SupportedLanguage =>
  language in EMAIL_TEXT ? (language as SupportedLanguage) : 'fr'
