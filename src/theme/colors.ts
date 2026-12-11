/**
 * Colour tokens. Every colour in the app comes from here; screens never
 * hard-code hex values. Palette: a premium "gold + onyx" look. Brand fills
 * are plain gold (`brand`, with a barely visible shift to `brand2`) that always carries dark
 * `onBrand` ink (contrast >= 5.5:1); gold text on backgrounds uses
 * `brandDark`, deepened in light mode for contrast. Neutrals are warm-tinted.
 */
export interface ColorTokens {
  /** Gradient start and the solid brand fill. */
  brand: string;
  /** Gradient end. */
  brand2: string;
  brandPressed: string;
  /** Brand-coloured text and icons on the page background. */
  brandDark: string;
  brandInk: string;
  onBrand: string;
  /** Translucent white fill on top of a brand gradient (glass buttons). */
  onBrandGlass: string;
  /** Hairlines and rings on top of a brand gradient. */
  onBrandLine: string;
  ink: string;
  ink2: string;
  muted: string;
  line: string;
  surface: string;
  /** Tinted fill for tonal buttons, chips and icon tiles. */
  soft: string;
  /** Filled input background. */
  field: string;
  background: string;
  card: string;
  inverse: string;
  onInverse: string;
  danger: string;
  dangerBg: string;
  warn: string;
  warnBg: string;
  info: string;
  infoBg: string;
  success: string;
  successBg: string;
  skeleton: string;
  /** Soft colour used for brand-tinted shadows. */
  shadow: string;
  glowA: string;
  glowB: string;
}

export const lightColors: ColorTokens = {
  brand: '#d4af37',
  brand2: '#c9a52e',
  brandPressed: '#c29d2a',
  brandDark: '#8a6a10',
  brandInk: '#6e540c',
  onBrand: '#1a1610',
  onBrandGlass: 'rgba(26,22,16,0.12)',
  onBrandLine: 'rgba(255,255,255,0.65)',
  ink: '#1a1712',
  ink2: '#3a342a',
  muted: '#6f675a',
  line: '#ebe4d6',
  surface: '#fbf8f2',
  soft: '#f7efd9',
  field: '#f3eee4',
  background: '#f6f2ea',
  card: '#ffffff',
  inverse: '#1a1712',
  onInverse: '#fbf8f2',
  danger: '#b3261e',
  dangerBg: '#fbe9e7',
  warn: '#8a5a00',
  warnBg: '#fff4dc',
  info: '#1f4e8c',
  infoBg: '#e8f0fb',
  success: '#2e6b2f',
  successBg: '#eaf4e4',
  skeleton: '#efe8da',
  shadow: '#2a2010',
  glowA: '#e6c565',
  glowB: '#b8892b',
};

export const darkColors: ColorTokens = {
  brand: '#d4af37',
  brand2: '#c9a52e',
  brandPressed: '#c29d2a',
  brandDark: '#e6c565',
  brandInk: '#f0d68a',
  onBrand: '#1a1610',
  onBrandGlass: 'rgba(26,22,16,0.12)',
  onBrandLine: 'rgba(255,255,255,0.65)',
  ink: '#f6f1e6',
  ink2: '#d8cfbd',
  muted: '#a39a88',
  line: '#2e2a22',
  surface: '#16140f',
  soft: '#2a2416',
  field: '#1f1c15',
  background: '#0d0c09',
  card: '#1a1813',
  inverse: '#f6f1e6',
  onInverse: '#1a1610',
  danger: '#ff8a80',
  dangerBg: '#3a1c1a',
  warn: '#f0c674',
  warnBg: '#3a2e14',
  info: '#9ec1f0',
  infoBg: '#17263a',
  success: '#9ed49a',
  successBg: '#16291a',
  skeleton: '#26221a',
  shadow: '#000000',
  glowA: '#d4af37',
  glowB: '#8a6a10',
};

/**
 * Eye protection mode: pure black background (black pixels are switched off
 * on OLED screens, which saves battery), soft warm grey text instead of
 * bright white, and desaturated, dimmer gold. Contrast stays readable
 * (body text about 12:1, muted text about 4.6:1) without glare.
 */
export const eyeComfortColors: ColorTokens = {
  brand: '#a8892e',
  brand2: '#9c7f2a',
  brandPressed: '#937828',
  brandDark: '#bfa260',
  brandInk: '#cdb57a',
  onBrand: '#0a0906',
  onBrandGlass: 'rgba(0,0,0,0.15)',
  onBrandLine: 'rgba(0,0,0,0.3)',
  ink: '#cfc6b4',
  ink2: '#a89f8e',
  muted: '#7d7567',
  line: '#1c1a16',
  surface: '#050504',
  soft: '#17140d',
  field: '#121110',
  background: '#000000',
  card: '#0b0a08',
  inverse: '#cfc6b4',
  onInverse: '#000000',
  danger: '#d98880',
  dangerBg: '#1f0f0d',
  warn: '#c9a55c',
  warnBg: '#1c160a',
  info: '#8ea8c9',
  infoBg: '#0c1420',
  success: '#8fb98b',
  successBg: '#0d170d',
  skeleton: '#141310',
  shadow: '#000000',
  glowA: '#000000',
  glowB: '#000000',
};
