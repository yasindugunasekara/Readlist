import { extractWorkId } from '../../utils/extractWorkId';
import { cleanDescription, readText } from '../../utils/formatters';
import type {
  BookDetails,
  BookSummary,
  RawAuthor,
  RawSearchResponse,
  RawWork,
  SearchPage,
} from './types';

const AUTHOR_ID = /^OL\d{1,12}A$/;

export function mapSearchResponse(raw: RawSearchResponse): SearchPage {
  const books: BookSummary[] = [];
  for (const doc of raw.docs ?? []) {
    const workId = extractWorkId(doc.key);
    if (!workId || !doc.title) {
      continue; // skip malformed entries instead of crashing the list
    }
    books.push({
      workId,
      title: doc.title,
      authors: doc.author_name?.slice(0, 3) ?? [],
      coverId:
        typeof doc.cover_i === 'number' && doc.cover_i > 0 ? doc.cover_i : null,
      firstPublishYear: doc.first_publish_year ?? null,
      editionCount: doc.edition_count ?? 0,
    });
  }
  return { numFound: raw.numFound ?? 0, books };
}

export function extractAuthorId(key: unknown): string | null {
  if (typeof key !== 'string') {
    return null;
  }
  const id = key.replace(/^\/authors\//, '');
  return AUTHOR_ID.test(id) ? id : null;
}

export function mapWork(raw: RawWork, workId: string): BookDetails {
  const description = readText(raw.description);
  return {
    workId,
    title: raw.title ?? 'Untitled',
    description: description ? cleanDescription(description) : null,
    subjects: (raw.subjects ?? []).slice(0, 8),
    coverId: raw.covers?.find(c => c > 0) ?? null,
    firstPublished: raw.first_publish_date ?? null,
    authorIds: (raw.authors ?? [])
      .map(a => extractAuthorId(a.author?.key))
      .filter((id): id is string => id !== null)
      .slice(0, 2),
  };
}

export function mapAuthorName(raw: RawAuthor): string {
  return raw.name ?? raw.personal_name ?? 'Unknown author';
}

/**
 * Infinite-scroll paging rule: ask for the next page only while there are
 * more results than we have already requested.
 */
export function getNextPageParam(
  lastPage: SearchPage,
  lastPageParam: number,
  pageSize: number,
): number | undefined {
  if (lastPage.books.length === 0) {
    return undefined;
  }
  return lastPageParam * pageSize < lastPage.numFound
    ? lastPageParam + 1
    : undefined;
}
