import { config } from '../services/config';

export function coverUrl(
  coverId: number | null | undefined,
  size: 'S' | 'M' | 'L' = 'M',
) {
  return coverId ? `${config.coversBaseUrl}/b/id/${coverId}-${size}.jpg` : null;
}

export function formatAuthors(authors: readonly string[] | undefined): string {
  if (!authors || authors.length === 0) {
    return 'Unknown author';
  }
  if (authors.length <= 2) {
    return authors.join(' & ');
  }
  return `${authors[0]} & ${authors.length - 1} others`;
}

export function pluralise(count: number, word: string): string {
  return `${count} ${word}${count === 1 ? '' : 's'}`;
}

/** Open Library descriptions are either a string or { value: string }. */
export function readText(value: unknown): string | null {
  if (typeof value === 'string') {
    return value.trim() || null;
  }
  if (value && typeof value === 'object' && 'value' in value) {
    const inner = (value as { value: unknown }).value;
    return typeof inner === 'string' ? inner.trim() || null : null;
  }
  return null;
}

/** Removes Open Library's markdown-ish links "[text](url)" and source notes. */
export function cleanDescription(text: string): string {
  return text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/-{5,}[\s\S]*$/, '')
    .replace(/\r\n/g, '\n')
    .trim();
}
