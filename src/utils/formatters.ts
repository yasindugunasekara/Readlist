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

/**
 * Makes an Open Library description readable while keeping all of it:
 * inline links "[text](url)" become "text", reference links "([source][1])"
 * and their "[1]: url" lines are dropped, the "----------" notes section at
 * the end is removed, and paragraphs are kept (one blank line between).
 */
export function cleanDescription(text: string): string {
  return text
    .replace(/\r\n?/g, '\n')
    .replace(/-{5,}[\s\S]*$/, '')
    .replace(/^\s*\[\d+\]:.*$/gm, '')
    .replace(/\s*\(\[[^\]]+\]\[\d+\]\)/g, '')
    .replace(/\[([^\]]+)\]\[\d+\]/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}
