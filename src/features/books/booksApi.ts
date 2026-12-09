import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { config } from '../../services/config';
import { extractWorkId } from '../../utils/extractWorkId';
import {
  getNextPageParam,
  mapAuthorName,
  mapSearchResponse,
  mapWork,
} from './mappers';
import type { Subject } from './subjects';
import type {
  BookDetails,
  RawAuthor,
  RawSearchResponse,
  RawWork,
  SearchPage,
} from './types';

/** Home feed: a subject, or a free-text search when `search` is not empty. */
export interface BookFeedArgs {
  subject: Subject;
  search: string;
}

const SEARCH_FIELDS =
  'key,title,author_name,cover_i,first_publish_year,edition_count';

/** Open Library (public, no auth). No tokens are ever sent here. */
export const booksApi = createApi({
  reducerPath: 'booksApi',
  baseQuery: fetchBaseQuery({
    baseUrl: config.booksBaseUrl,
    timeout: config.requestTimeoutMs,
  }),
  keepUnusedDataFor: 300,
  endpoints: build => ({
    /** The twist: paged book list for infinite scroll. */
    getBooks: build.infiniteQuery<SearchPage, BookFeedArgs, number>({
      infiniteQueryOptions: {
        initialPageParam: 1,
        getNextPageParam: (lastPage, _allPages, lastPageParam) =>
          getNextPageParam(lastPage, lastPageParam, config.pageSize),
      },
      query: ({ queryArg, pageParam }) => ({
        url: '/search.json',
        params: {
          ...(queryArg.search
            ? { q: queryArg.search }
            : { subject: queryArg.subject }),
          page: pageParam,
          limit: config.pageSize,
          fields: SEARCH_FIELDS,
        },
      }),
      transformResponse: (raw: RawSearchResponse) => mapSearchResponse(raw),
    }),
    getBook: build.query<BookDetails, string>({
      queryFn: async (workId, _api, _extra, baseQuery) => {
        const id = extractWorkId(workId);
        if (!id) {
          return { error: { status: 400, data: 'Invalid book id' } };
        }
        const result = await baseQuery(`/works/${id}.json`);
        if (result.error) {
          return { error: result.error };
        }
        return { data: mapWork(result.data as RawWork, id) };
      },
    }),
    getAuthorName: build.query<string, string>({
      query: authorId => `/authors/${encodeURIComponent(authorId)}.json`,
      transformResponse: (raw: RawAuthor) => mapAuthorName(raw),
    }),
  }),
});

export const {
  useGetBooksInfiniteQuery,
  useGetBookQuery,
  useGetAuthorNameQuery,
} = booksApi;
