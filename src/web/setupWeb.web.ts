/**
 * Browser-only polish for the Expo web preview (fonts are loaded by
 * src/expo/ExpoApp.tsx with expo-font, on web and in Expo Go alike).
 */

/** The project's tsconfig has no DOM types, so describe the bit we use. */
interface WebDocument {
  head: { appendChild(node: unknown): void };
  createElement(tag: 'style'): { textContent: string };
}

export function setupWeb(): void {
  const doc = (globalThis as unknown as { document: WebDocument }).document;
  const style = doc.createElement('style');
  style.textContent = [
    // TextField already draws its own focus border, so drop the browser outline.
    'input:focus, textarea:focus { outline: none; }',
    // No visible scroll bars, smooth scrolling, crisp text.
    '* { scrollbar-width: none; -ms-overflow-style: none; }',
    '*::-webkit-scrollbar { display: none; }',
    'html, body, div { scroll-behavior: smooth; }',
    'body { -webkit-font-smoothing: antialiased; }',
    'body { -webkit-tap-highlight-color: transparent; }',
  ].join('\n');
  doc.head.appendChild(style);
}
