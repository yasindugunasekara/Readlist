/**
 * The infinite scroll twist, tested on the hook that drives the Home list:
 * pages are joined in order, duplicates are removed, the end of the list
 * stops further requests, and pull-to-refresh starts again from page 1.
 */
import React, { PropsWithChildren } from 'react';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import { Provider } from 'react-redux';
import { jsonResponse, makeTestStore } from '../../../test-utils';
import { useBookFeed } from '../useBookFeed';

const fetchMock = jest.fn();

const urlOf = (input: unknown) =>
  typeof input === 'string' ? input : (input as Request).url;

function searchPage(from: number, count: number, numFound: number) {
  return {
    numFound,
    docs: Array.from({ length: count }, (_, i) => ({
      key: `/works/OL${from + i}W`,
      title: `Book ${from + i}`,
    })),
  };
}

/** Page n of a 45-book subject; page 2 repeats OL20W from page 1. */
function serveSubject() {
  fetchMock.mockImplementation(async (input: unknown) => {
    const url = urlOf(input);
    if (url.includes('page=3')) {
      return jsonResponse(searchPage(39, 5, 45));
    }
    if (url.includes('page=2')) {
      return jsonResponse(searchPage(20, 20, 45));
    }
    return jsonResponse(searchPage(1, 20, 45));
  });
}

async function renderFeed() {
  const store = makeTestStore();
  function Wrapper({ children }: PropsWithChildren) {
    return <Provider store={store}>{children}</Provider>;
  }
  return renderHook(() => useBookFeed('fiction'), { wrapper: Wrapper });
}

const pageRequests = () =>
  fetchMock.mock.calls
    .map(([input]) => urlOf(input))
    .map(url => new URL(url).searchParams.get('page'));

beforeEach(() => {
  fetchMock.mockReset();
  globalThis.fetch = fetchMock as unknown as typeof fetch;
});

describe('useBookFeed (infinite scroll)', () => {
  it('loads the first page of 20 books', async () => {
    serveSubject();
    const { result } = await renderFeed();

    await waitFor(() => expect(result.current.books).toHaveLength(20));
    expect(result.current.total).toBe(45);
    expect(result.current.reachedEnd).toBe(false);
    expect(pageRequests()).toEqual(['1']);
  });

  it('adds the next page and never shows the same book twice', async () => {
    serveSubject();
    const { result } = await renderFeed();
    await waitFor(() => expect(result.current.books).toHaveLength(20));

    await act(async () => result.current.loadMore());

    await waitFor(() => expect(result.current.books).toHaveLength(39));
    const ids = result.current.books.map(b => b.workId);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids[0]).toBe('OL1W');
    expect(ids[38]).toBe('OL39W');
  });

  it('stops asking for more once the last page has loaded', async () => {
    serveSubject();
    const { result } = await renderFeed();
    await waitFor(() => expect(result.current.books).toHaveLength(20));
    await act(async () => result.current.loadMore());
    await waitFor(() => expect(result.current.books).toHaveLength(39));
    await act(async () => result.current.loadMore());
    await waitFor(() => expect(result.current.reachedEnd).toBe(true));

    const before = fetchMock.mock.calls.length;
    await act(async () => result.current.loadMore());
    expect(fetchMock.mock.calls.length).toBe(before);
    expect(result.current.books).toHaveLength(43);
  });

  it('pull-to-refresh reloads from page 1', async () => {
    serveSubject();
    const { result } = await renderFeed();
    await waitFor(() => expect(result.current.books).toHaveLength(20));
    await act(async () => result.current.loadMore());
    await waitFor(() => expect(result.current.books).toHaveLength(39));

    fetchMock.mockClear();
    await act(async () => {
      await result.current.refresh();
    });

    expect(pageRequests()[0]).toBe('1');
    expect(result.current.refreshing).toBe(false);
  });

  it('keeps the books and flags the error when a refresh fails', async () => {
    serveSubject();
    const { result } = await renderFeed();
    await waitFor(() => expect(result.current.books).toHaveLength(20));

    fetchMock.mockImplementation(async () => {
      throw new TypeError('Network request failed');
    });
    await act(async () => {
      await result.current.refresh();
    });

    await waitFor(() => expect(result.current.refreshFailed).toBe(true));
    expect(result.current.books).toHaveLength(20);
    expect(result.current.isInitialError).toBe(false);
  });
});
