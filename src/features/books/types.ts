/** A book as shown on a list card. `workId` is the Open Library work id. */
export interface BookSummary {
  workId: string;
  title: string;
  authors: string[];
  coverId: number | null;
  firstPublishYear: number | null;
  editionCount: number;
}

export interface SearchPage {
  numFound: number;
  books: BookSummary[];
}

export interface BookDetails {
  workId: string;
  title: string;
  description: string | null;
  subjects: string[];
  coverId: number | null;
  firstPublished: string | null;
  authorIds: string[];
}

/* Raw Open Library shapes (only the fields we read). */
export interface RawSearchDoc {
  key?: string;
  title?: string;
  author_name?: string[];
  cover_i?: number;
  first_publish_year?: number;
  edition_count?: number;
}

export interface RawSearchResponse {
  numFound?: number;
  docs?: RawSearchDoc[];
}

export interface RawWork {
  key?: string;
  title?: string;
  description?: string | { value?: string };
  subjects?: string[];
  covers?: number[];
  first_publish_date?: string;
  authors?: { author?: { key?: string } }[];
}

export interface RawAuthor {
  name?: string;
  personal_name?: string;
}
