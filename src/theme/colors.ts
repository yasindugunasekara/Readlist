/**
 * Colour tokens. Every colour in the app comes from here; screens never
 * hard-code hex values. Palette follows a clean "mint + ink" look:
 * mint fills always carry ink text, green text uses `brandDark`,
 * and neutrals are green-tinted (no pure black or grey).
 */
export interface ColorTokens {
  brand: string;
  brandPressed: string;
  brandDark: string;
  brandInk: string;
  onBrand: string;
  ink: string;
  ink2: string;
  muted: string;
  line: string;
  surface: string;
  soft: string;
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
  skeleton: string;
  glowA: string;
  glowB: string;
}

export const lightColors: ColorTokens = {
  brand: '#88e788',
  brandPressed: '#7ad97a',
  brandDark: '#3d7f45',
  brandInk: '#2c6e38',
  onBrand: '#18221a',
  ink: '#18221a',
  ink2: '#2e3b30',
  muted: '#667067',
  line: '#e2e9e2',
  surface: '#f8fbf8',
  soft: '#eefaee',
  background: '#f5faf4',
  card: '#ffffff',
  inverse: '#18221a',
  onInverse: '#ffffff',
  danger: '#a12f2f',
  dangerBg: '#fdecec',
  warn: '#8a5a00',
  warnBg: '#fff6e0',
  info: '#1f4e8c',
  infoBg: '#e8f0fb',
  skeleton: '#e8efe8',
  glowA: '#88e788',
  glowB: '#3d7f45',
};

export const darkColors: ColorTokens = {
  brand: '#88e788',
  brandPressed: '#7ad97a',
  brandDark: '#88e788',
  brandInk: '#a8f0a8',
  onBrand: '#18221a',
  ink: '#eef5ee',
  ink2: '#c9d6ca',
  muted: '#9aa79b',
  line: '#2e3b30',
  surface: '#18221a',
  soft: '#223024',
  background: '#121a14',
  card: '#1b241d',
  inverse: '#eef5ee',
  onInverse: '#18221a',
  danger: '#f19a9a',
  dangerBg: '#3a1d1d',
  warn: '#f0c674',
  warnBg: '#3a2e14',
  info: '#9ec1f0',
  infoBg: '#17263a',
  skeleton: '#26322a',
  glowA: '#88e788',
  glowB: '#3d7f45',
};
