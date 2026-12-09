/**
 * Colour tokens. Every colour in the app comes from here; screens never
 * hard-code hex values. Palette is a premium "gold + onyx" look:
 * gold fills always carry dark ink text, gold text uses `brandDark`
 * (deepened in light mode for contrast), and neutrals are warm-tinted.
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
  brand: '#d4af37',
  brandPressed: '#c29d2a',
  brandDark: '#8a6a10',
  brandInk: '#6e540c',
  onBrand: '#1a1610',
  ink: '#1a1712',
  ink2: '#3a342a',
  muted: '#6f675a',
  line: '#ebe4d6',
  surface: '#fbf8f2',
  soft: '#f7efd9',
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
  skeleton: '#efe8da',
  glowA: '#e6c565',
  glowB: '#b8892b',
};

export const darkColors: ColorTokens = {
  brand: '#d4af37',
  brandPressed: '#c29d2a',
  brandDark: '#e6c565',
  brandInk: '#f0d68a',
  onBrand: '#1a1610',
  ink: '#f6f1e6',
  ink2: '#d8cfbd',
  muted: '#a39a88',
  line: '#2e2a22',
  surface: '#16140f',
  soft: '#2a2416',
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
  skeleton: '#26221a',
  glowA: '#d4af37',
  glowB: '#8a6a10',
};
