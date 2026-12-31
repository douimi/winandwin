import { contrast, mix, readableOn, settle } from './color'

export interface AtmosphereTheme {
  name: string
  label: string
  // Colors
  /** A complete CSS `background` value, pattern included */
  bgGradient: string
  primaryText: string
  secondaryText: string
  cardBg: string
  cardBorder: string
  buttonBg: string
  buttonText: string
  /** Darker edge under the button */
  buttonGlow: string
  accentColor: string
  // Wheel colors (override segment colors)
  wheelColors: string[]
  wheelBorder: string
  wheelCenter: string
  /** Text on the rim; each wedge computes its own with readableOn() */
  wheelText: string
  // Typography
  fontWeight: string
  titleSize: string
  /** Solid colour behind the pattern: status bar, veil over a photo */
  ground: string
  /** The wedge that wins nothing */
  wheelLose: string
  /** Coupon paper and sheets, always light with dark text */
  paper: string
  fontFamily: string
  /** Corner radius of buttons and cards */
  radius: string
  /** Room kept free above the shop name for the decor */
  topInset: string
}

const SANS = 'system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans Arabic", sans-serif'
const DISPLAY = `"Bricolage", ${SANS}`
const SERIF = '"Iowan Old Style", "Palatino Linotype", Palatino, "Noto Serif", Georgia, serif'

export const ATMOSPHERES: Record<string, AtmosphereTheme> = {
  // A funfair stand: sun rays behind the wheel
  joyful: {
    name: 'joyful',
    label: 'Joyful & Fun',
    bgGradient: 'repeating-conic-gradient(from 6deg at 50% 46%, #ffd257 0 12deg, #ffc52e 0 24deg)',
    primaryText: '#1f1a2e',
    secondaryText: '#4b3d22',
    cardBg: '#fff6da',
    cardBorder: '#e0a512',
    buttonBg: '#d0213f',
    buttonText: '#ffffff',
    buttonGlow: '#8f1029',
    accentColor: '#1766c9',
    wheelColors: ['#d92f3d', '#1766c9', '#ffffff', '#0a7d5e', '#f58fb8', '#24306b'],
    wheelBorder: '#1f1a2e',
    wheelCenter: '#ffffff',
    wheelText: '#ffd257',
    fontWeight: '800',
    titleSize: '2.125rem',
    ground: '#ffc52e',
    wheelLose: '#fbe7b0',
    paper: '#ffffff',
    fontFamily: DISPLAY,
    radius: '18px',
    topInset: '0px',
  },
  // A hotel lobby: deep green, brass lines, serif
  premium: {
    name: 'premium',
    label: 'Premium & Elegant',
    bgGradient:
      'repeating-radial-gradient(circle at 50% 104%, #0f2d27 0 53px, #213f36 54px 55px, #0f2d27 56px)',
    primaryText: '#f5ecda',
    secondaryText: '#c9cfbf',
    cardBg: '#173b33',
    cardBorder: '#6f6a48',
    buttonBg: '#dcb974',
    buttonText: '#14241f',
    buttonGlow: '#92733a',
    accentColor: '#dcb974',
    wheelColors: ['#1b4d42', '#efe3ca', '#7b2d38', '#d3ac62', '#0a1f1a', '#b9c4ae'],
    wheelBorder: '#dcb974',
    wheelCenter: '#f5ecda',
    wheelText: '#14241f',
    fontWeight: '500',
    titleSize: '2.125rem',
    ground: '#0f2d27',
    wheelLose: '#35564b',
    paper: '#fbf5e8',
    fontFamily: SERIF,
    radius: '6px',
    topInset: '0px',
  },
  // A cafe terrace: striped awning over cream
  warm: {
    name: 'warm',
    label: 'Warm & Cozy',
    bgGradient: [
      'radial-gradient(circle 14px at 14px 0, #b8472a 97%, transparent) 50% 30px / 56px 16px repeat-x',
      'radial-gradient(circle 14px at 42px 0, #fffaf0 97%, transparent) 50% 30px / 56px 16px repeat-x',
      'repeating-linear-gradient(90deg, #b8472a 0 28px, #fffaf0 28px 56px) 50% 0 / 56px 30px repeat-x',
      '#f3dfc3',
    ].join(', '),
    primaryText: '#3b1d10',
    secondaryText: '#6a432f',
    cardBg: '#fdf3e2',
    cardBorder: '#d3ab7e',
    buttonBg: '#a63c20',
    buttonText: '#ffffff',
    buttonGlow: '#6d2210',
    accentColor: '#54662f',
    wheelColors: ['#a63c20', '#f6d089', '#54662f', '#fffaf0', '#5a2d1b', '#e08a4c'],
    wheelBorder: '#3b1d10',
    wheelCenter: '#fffaf0',
    wheelText: '#f6d089',
    fontWeight: '700',
    titleSize: '2rem',
    ground: '#f3dfc3',
    wheelLose: '#dfc3a0',
    paper: '#fffaf0',
    fontFamily: SERIF,
    radius: '14px',
    topInset: '40px',
  },
  // A picture book: sun, clouds and hills cut out of paper
  kids: {
    name: 'kids',
    label: 'Child-Friendly',
    bgGradient: [
      'radial-gradient(circle 56px at 100% 0, #ffd23f 98%, transparent)',
      'radial-gradient(circle 16px at 6px 46px, #ffffff 96%, transparent)',
      'radial-gradient(circle 23px at 34px 39px, #ffffff 97%, transparent)',
      'radial-gradient(circle 15px at 62px 47px, #ffffff 96%, transparent)',
      'radial-gradient(ellipse 78% 104px at 12% 100%, #6fc77c 99%, transparent)',
      'radial-gradient(ellipse 90% 138px at 92% 100%, #86cf6a 99%, transparent)',
      '#a9def5',
    ].join(', '),
    primaryText: '#12324a',
    secondaryText: '#264a62',
    cardBg: '#e6f6fd',
    cardBorder: '#64aecd',
    buttonBg: '#d1361f',
    buttonText: '#ffffff',
    buttonGlow: '#8c1d0c',
    accentColor: '#ffd23f',
    wheelColors: ['#e8432e', '#ffd23f', '#1f77c9', '#ffffff', '#3c9f4c', '#ff9d3b'],
    wheelBorder: '#12324a',
    wheelCenter: '#ffd23f',
    wheelText: '#ffffff',
    fontWeight: '800',
    titleSize: '2.25rem',
    ground: '#a9def5',
    wheelLose: '#cfe6ee',
    paper: '#ffffff',
    fontFamily: DISPLAY,
    radius: '26px',
    topInset: '0px',
  },
}

/**
 * Build a custom atmosphere from merchant's chosen colors: the page is wrapped
 * like a present, in c1 with a ribbon. c1 = primary, c2 = secondary, c3 = accent
 */
export function buildCustomAtmosphere(c1: string, c2: string, c3: string): AtmosphereTheme {
  const ground = settle(c1)
  const text = readableOn(ground)
  // The ribbon moves away from the text colour, so text over it stays readable
  const ribbon = mix(ground, text === '#ffffff' ? '#000000' : '#ffffff', 0.2)
  const band = `transparent calc(50% - 34px), ${ribbon} 0 calc(50% + 34px), transparent 0`
  const button = [c3, c2].map((c) => settle(c)).find((c) => contrast(c, ground) >= 2) ?? text

  return {
    name: 'custom',
    label: 'Custom',
    bgGradient: `linear-gradient(90deg, ${band}), linear-gradient(${band}), ${ground}`,
    primaryText: text,
    secondaryText: mix(text, ground, contrast(text, ground) > 8 ? 0.2 : 0.06),
    cardBg: ribbon,
    cardBorder: mix(ground, text, 0.35),
    buttonBg: button,
    buttonText: readableOn(button),
    buttonGlow: mix(button, '#000000', 0.38),
    accentColor: c3,
    wheelColors: [c2, c3, '#ffffff', mix(c2, '#000000', 0.45), mix(c3, '#ffffff', 0.6), mix(c1, '#000000', 0.3)]
      .map((c) => settle(c, 4.6)),
    wheelBorder: text,
    wheelCenter: '#ffffff',
    wheelText: ground,
    fontWeight: '800',
    titleSize: '2.125rem',
    ground,
    wheelLose: mix(c1, '#ffffff', 0.75),
    paper: '#ffffff',
    fontFamily: DISPLAY,
    radius: '16px',
    topInset: '0px',
  }
}

export function getAtmosphere(name: string, customColors?: { c1: string; c2: string; c3: string }): AtmosphereTheme {
  if (name === 'custom' && customColors) {
    return buildCustomAtmosphere(customColors.c1, customColors.c2, customColors.c3)
  }
  return ATMOSPHERES[name] ?? ATMOSPHERES['joyful']!
}
