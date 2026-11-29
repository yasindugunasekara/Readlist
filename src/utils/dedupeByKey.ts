/**
 * Returns the items with duplicate keys removed, keeping the first one.
 * Used to merge infinite-scroll pages so no book appears twice even when
 * the API shifts results between pages.
 */
export function dedupeByKey<T, K extends keyof T>(
  items: readonly T[],
  key: K,
): T[] {
  const seen = new Set<T[K]>();
  const out: T[] = [];
  for (const item of items) {
    const id = item[key];
    if (!seen.has(id)) {
      seen.add(id);
      out.push(item);
    }
  }
  return out;
}
