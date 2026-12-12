import { useCallback, useMemo, useState } from 'react';
import { dedupeByKey } from '../../utils/dedupeByKey';
import { useGetBooksInfiniteQuery } from './booksApi';
import type { Subject } from './subjects';
import type { BookSummary } from './types';

/**
 * Infinite-scroll logic for the Home list, kept out of the screen:
 * - merges every loaded page and removes duplicate works,
 * - only asks for the next page when one exists and none is loading,
 * - pull-to-refresh reloads from page 1,
 * - a non-empty `search` searches every book instead of one subject.
 */
export function useBookFeed(subject: Subject, search = '') {
  const query = useGetBooksInfiniteQuery({ subject, search: search.trim() });
  const {
    data,
    isLoading,
    isFetching,
    isError,
    isFetchingNextPage,
    isFetchNextPageError,
    hasNextPage,
    fetchNextPage,
    refetch,
  } = query;
  const [refreshing, setRefreshing] = useState(false);

  const books: BookSummary[] = useMemo(
    () => dedupeByKey(data?.pages.flatMap(p => p.books) ?? [], 'workId'),
    [data],
  );

  const loadMore = useCallback(() => {
    if (hasNextPage && !isFetching && !isFetchNextPageError) {
      fetchNextPage();
    }
  }, [hasNextPage, isFetching, isFetchNextPageError, fetchNextPage]);

  const retryMore = useCallback(() => {
    fetchNextPage();
  }, [fetchNextPage]);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await refetch({ refetchCachedPages: false });
    } finally {
      setRefreshing(false);
    }
  }, [refetch]);

  return {
    books,
    total: data?.pages[0]?.numFound ?? 0,
    isInitialLoading: isLoading,
    isInitialError: isError && books.length === 0,
    // Pull-to-refresh failed but the old books are still shown.
    refreshFailed: isError && !isFetchNextPageError && books.length > 0,
    isEmpty: !isFetching && !isError && books.length === 0,
    isLoadingMore: isFetchingNextPage,
    loadMoreFailed: isFetchNextPageError,
    reachedEnd: !hasNextPage && books.length > 0,
    refreshing,
    loadMore,
    retryMore,
    refresh,
    retry: () => refetch(),
  };
}
