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

/** The "story" facts Open Library tags a work with. */
export interface BookStory {
  /** Characters. */
  people: string[];
  places: string[];
  /** Time periods the story is set in. */
  times: string[];
}

export interface BookDetails {
  workId: string;
  title: string;
  /** The full description; paragraphs are separated by a blank line. */
  description: string | null;
  /** A short excerpt, shown when there is no description. */
  excerpt: string | null;
  subjects: string[];
  story: BookStory;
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
  subject_people?: string[];
  subject_places?: string[];
  subject_times?: string[];
  excerpts?: { excerpt?: string | { value?: string } }[];
  first_sentence?: string | { value?: string };
  covers?: number[];
  first_publish_date?: string;
  authors?: { author?: { key?: string } }[];
}

export interface RawAuthor {
  name?: string;
  personal_name?: string;
}
