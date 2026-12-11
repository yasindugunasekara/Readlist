/**
 * Home screen (assignment: "API items as cards with loading, error (with
 * retry) and empty states", "show the user's name in the header") and the
 * infinite scroll twist ("loads in pages", "loading more", "no duplicates").
 */
import React from 'react';
import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { sessionStarted } from '../../auth/authSlice';
import { selectIsFavourite } from '../../favourites/selectors';
import {
  EMILY,
  jsonResponse,
  makeTestStore,
  renderWithProviders,
} from '../../../test-utils';
import { HomeScreen } from '../screens/HomeScreen';

const fetchMock = jest.fn();
const navigation = { navigate: jest.fn() };

/** An Open Library search response with works OL{from}W … OL{from+count-1}W. */
function searchPage(from: number, count: number, numFound: number) {
  return {
    numFound,
    docs: Array.from({ length: count }, (_, i) => ({
      key: `/works/OL${from + i}W`,
      title: `Book ${from + i}`,
      author_name: ['Some Author'],
      first_publish_year: 2000,
      edition_count: 3,
    })),
  };
}

const urlOf = (input: unknown) =>
  typeof input === 'string' ? input : (input as Request).url;

async function renderHome() {
  const store = makeTestStore();
  store.dispatch(sessionStarted(EMILY));
  await renderWithProviders(
    <HomeScreen
      navigation={navigation as never}
      route={{ key: 'BookList', name: 'BookList', params: undefined }}
    />,
    { store },
  );
  return store;
}

beforeEach(() => {
  jest.clearAllMocks();
  fetchMock.mockReset();
  globalThis.fetch = fetchMock as unknown as typeof fetch;
});

describe('HomeScreen', () => {
  it("shows the signed-in user's name in the header", async () => {
    fetchMock.mockResolvedValue(jsonResponse(searchPage(1, 3, 3)));
    await renderHome();
    expect(screen.getByText('Emily')).toBeTruthy();
    expect(await screen.findByText('Book 1')).toBeTruthy();
  });

  it('shows a loading skeleton, then the books as cards', async () => {
    let respond!: (r: Response) => void;
    fetchMock.mockReturnValue(new Promise<Response>(r => (respond = r)));
    await renderHome();

    expect(screen.getByTestId('skeleton-list')).toBeTruthy();

    respond(jsonResponse(searchPage(1, 2, 2)));
    expect(await screen.findByText('Book 1')).toBeTruthy();
    expect(screen.getByText('Book 2')).toBeTruthy();
    expect(screen.queryByTestId('skeleton-list')).toBeNull();
  });

  it('shows an error with a retry button that loads the list again', async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse({ error: 'down' }, 500))
      .mockResolvedValue(jsonResponse(searchPage(1, 2, 2)));
    await renderHome();

    expect(await screen.findByTestId('error-view')).toBeTruthy();
    await fireEvent.press(screen.getByText('Try again'));

    expect(await screen.findByText('Book 1')).toBeTruthy();
    expect(screen.queryByTestId('error-view')).toBeNull();
  });

  it('shows a clear empty state when a search finds nothing', async () => {
    fetchMock.mockImplementation(async (input: unknown) =>
      urlOf(input).includes('q=')
        ? jsonResponse({ numFound: 0, docs: [] })
        : jsonResponse(searchPage(1, 2, 2)),
    );
    await renderHome();
    await screen.findByText('Book 1');

    await fireEvent.changeText(screen.getByTestId('book-search'), 'zzqx');

    expect(await screen.findByText('No matches')).toBeTruthy();
    expect(screen.getByTestId('empty-state')).toBeTruthy();
  });

  it('waits for the user to stop typing before searching (debounce)', async () => {
    fetchMock.mockImplementation(async (input: unknown) =>
      urlOf(input).includes('q=')
        ? jsonResponse(searchPage(50, 1, 1))
        : jsonResponse(searchPage(1, 2, 2)),
    );
    await renderHome();
    await screen.findByText('Book 1');

    const search = screen.getByTestId('book-search');
    await fireEvent.changeText(search, 'd');
    await fireEvent.changeText(search, 'du');
    await fireEvent.changeText(search, 'dune');

    expect(await screen.findByText('Book 50')).toBeTruthy();
    const searches = fetchMock.mock.calls
      .map(([input]) => urlOf(input))
      .filter(url => url.includes('q='));
    expect(searches).toHaveLength(1);
    expect(searches[0]).toContain('q=dune');
  });

  it('twist: asks for page 2 when the list is scrolled to the end and shows "loading more"', async () => {
    let respondPage2!: (r: Response) => void;
    fetchMock.mockImplementation((input: unknown) =>
      urlOf(input).includes('page=2')
        ? new Promise<Response>(r => (respondPage2 = r))
        : Promise.resolve(jsonResponse(searchPage(1, 20, 45))),
    );
    await renderHome();
    await screen.findByText('Book 1');
    expect(screen.queryByTestId('loading-more')).toBeNull();

    await fireEvent(screen.getByTestId('book-list'), 'onEndReached');

    expect(await screen.findByTestId('loading-more')).toBeTruthy();
    expect(screen.getByText('Loading more books…')).toBeTruthy();
    const pageTwo = fetchMock.mock.calls
      .map(([input]) => urlOf(input))
      .filter(url => url.includes('page=2'));
    expect(pageTwo).toHaveLength(1);

    respondPage2(jsonResponse(searchPage(21, 20, 45)));
    await waitFor(() => expect(screen.queryByTestId('loading-more')).toBeNull());
  });

  it('opens Details with only the book id, and saves a favourite from the list', async () => {
    fetchMock.mockResolvedValue(jsonResponse(searchPage(1, 2, 2)));
    const store = await renderHome();
    await screen.findByText('Book 1');

    await fireEvent.press(screen.getByTestId('book-card-OL1W'));
    expect(navigation.navigate).toHaveBeenCalledWith('BookDetails', {
      workId: 'OL1W',
    });

    await fireEvent.press(screen.getByTestId('favourite-OL2W'));
    expect(selectIsFavourite(store.getState(), 'OL2W')).toBe(true);
  });
});
