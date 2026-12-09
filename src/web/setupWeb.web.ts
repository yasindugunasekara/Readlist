/**
 * Browser-only setup for the Expo web preview. Native builds bundle these
 * fonts themselves; the browser needs @font-face rules for:
 * - Feather, the icon font used by components/ui/Icon.tsx
 * - Inter, the app's typeface (files shared with the Android assets)
 */
const FONTS: Record<string, unknown> = {
  Feather: require('react-native-vector-icons/Fonts/Feather.ttf'),
  'Inter-Regular': require('../../android/app/src/main/assets/fonts/Inter-Regular.ttf'),
  'Inter-Medium': require('../../android/app/src/main/assets/fonts/Inter-Medium.ttf'),
  'Inter-SemiBold': require('../../android/app/src/main/assets/fonts/Inter-SemiBold.ttf'),
  'Inter-Bold': require('../../android/app/src/main/assets/fonts/Inter-Bold.ttf'),
  'Inter-ExtraBold': require('../../android/app/src/main/assets/fonts/Inter-ExtraBold.ttf'),
};

/** The project's tsconfig has no DOM types, so describe the bit we use. */
interface WebDocument {
  head: { appendChild(node: unknown): void };
  createElement(tag: 'style'): { textContent: string };
}

function assetUri(asset: unknown): string {
  if (typeof asset === 'string') {
    return asset;
  }
  const a = asset as { uri?: string; default?: string };
  return a.uri ?? a.default ?? '';
}

export function setupWeb(): void {
  const doc = (globalThis as unknown as { document: WebDocument }).document;
  const fontFaces = Object.entries(FONTS).map(
    ([family, asset]) =>
      `@font-face { src: url(${assetUri(asset)}); ` +
      `font-family: ${family}; font-display: swap; }`,
  );
  const style = doc.createElement('style');
  style.textContent = [
    ...fontFaces,
    // TextField already draws its own focus border, so drop the browser outline.
    'input:focus, textarea:focus { outline: none; }',
    // Apple-like: no visible scroll bars, smooth scrolling, crisp text.
    '* { scrollbar-width: none; -ms-overflow-style: none; }',
    '*::-webkit-scrollbar { display: none; }',
    'html, body, div { scroll-behavior: smooth; }',
    'body { -webkit-font-smoothing: antialiased; }',
    'body { -webkit-tap-highlight-color: transparent; }',
  ].join('\n');
  doc.head.appendChild(style);
}
