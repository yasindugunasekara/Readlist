import { dedupeByKey } from '../../../utils/dedupeByKey';
import { getNextPageParam, mapSearchResponse, mapWork } from '../mappers';
import type { SearchPage } from '../types';
import { columnsForWidth } from '../useColumns';

const page = (count: number, numFound: number): SearchPage => ({
  numFound,
  books: Array.from({ length: count }, (_, i) => ({
    workId: `OL${i + 1}W`,
    title: `Book ${i + 1}`,
    authors: [],
    coverId: null,
    firstPublishYear: null,
    editionCount: 0,
  })),
});

describe('infinite scroll paging', () => {
  it('asks for the next page while more results exist', () => {
    expect(getNextPageParam(page(20, 95), 1, 20)).toBe(2);
    expect(getNextPageParam(page(20, 95), 4, 20)).toBe(5);
  });

  it('stops after the last page', () => {
    expect(getNextPageParam(page(15, 95), 5, 20)).toBeUndefined();
    expect(getNextPageParam(page(20, 40), 2, 20)).toBeUndefined();
  });

  it('stops when a page comes back empty (avoids endless requests)', () => {
    expect(getNextPageParam(page(0, 1000), 3, 20)).toBeUndefined();
  });

  it('merges pages without duplicate books', () => {
    const a = page(3, 10).books;
    const b = [a[2], ...page(5, 10).books.slice(3)]; // OL3W repeated across pages
    const merged = dedupeByKey([...a, ...b], 'workId');
    expect(merged.map(x => x.workId)).toEqual([
      'OL1W',
      'OL2W',
      'OL3W',
      'OL4W',
      'OL5W',
    ]);
  });
});

describe('Open Library mappers', () => {
  it('maps search docs and skips malformed or unsafe entries', () => {
    const result = mapSearchResponse({
      numFound: 3,
      docs: [
        {
          key: '/works/OL893415W',
          title: 'Dune',
          author_name: ['Frank Herbert'],
          cover_i: 11481354,
          first_publish_year: 1965,
          edition_count: 120,
        },
        { key: '/works/../../authors/OL1A', title: 'Injected' },
        { key: '/works/OL1W' },
      ],
    });
    expect(result.numFound).toBe(3);
    expect(result.books).toEqual([
      {
        workId: 'OL893415W',
        title: 'Dune',
        authors: ['Frank Herbert'],
        coverId: 11481354,
        firstPublishYear: 1965,
        editionCount: 120,
      },
    ]);
  });

  it('handles missing covers, authors and description objects', () => {
    const book = mapWork(
      {
        title: 'Dune',
        description: {
          value: 'A desert planet. ([source][1])\n----------\n[1]: http://x',
        },
        covers: [-1, 42],
        authors: [
          { author: { key: '/authors/OL79034A' } },
          { author: { key: 'bad' } },
        ],
      },
      'OL893415W',
    );
    expect(book.coverId).toBe(42);
    expect(book.authorIds).toEqual(['OL79034A']);
    expect(book.description).toBe('A desert planet.');
    expect(book.subjects).toEqual([]);
    expect(book.story).toEqual({ people: [], places: [], times: [] });
    expect(book.excerpt).toBeNull();
  });

  it('keeps the whole story: every paragraph, characters, places and times', () => {
    const book = mapWork(
      {
        title: 'Fantastic Mr Fox',
        description:
          'Mr. Fox steals food every night.\r\n\r\nThe farmers try to catch him. See [the film](https://x.y).\r\n\r\nThe foxes dig deep.',
        subject_people: ['Mr. Fox', 'Boggis', 'Bunce', 'Bean'],
        subject_places: ['England'],
        subject_times: ['20th century'],
      },
      'OL45804W',
    );
    expect(book.description).toBe(
      'Mr. Fox steals food every night.\n\nThe farmers try to catch him. See the film.\n\nThe foxes dig deep.',
    );
    expect(book.story).toEqual({
      people: ['Mr. Fox', 'Boggis', 'Bunce', 'Bean'],
      places: ['England'],
      times: ['20th century'],
    });
  });

  it('falls back to an excerpt when there is no description', () => {
    const book = mapWork(
      {
        title: 'Dune',
        excerpts: [{ excerpt: { value: 'A beginning is a delicate time.' } }],
      },
      'OL893415W',
    );
    expect(book.description).toBeNull();
    expect(book.excerpt).toBe('A beginning is a delicate time.');
  });
});

describe('responsive columns', () => {
  it('uses 1 column on phones, 2 on tablets, 3 on wide screens', () => {
    expect(columnsForWidth(390)).toBe(1);
    expect(columnsForWidth(700)).toBe(2);
    expect(columnsForWidth(1200)).toBe(3);
  });
});
