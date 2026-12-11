/**
 * Details screen (assignment: "receives an item ID (not the whole object),
 * loads its own data and includes a favourite toggle").
 */
import React from 'react';
import { fireEvent, screen } from '@testing-library/react-native';
import { selectIsFavourite } from '../../favourites/selectors';
import { jsonResponse, renderWithProviders } from '../../../test-utils';
import { DetailsScreen } from '../screens/DetailsScreen';

jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useRoute: () => ({
    key: 'BookDetails',
    name: 'BookDetails',
    params: { workId: 'OL45804W' },
  }),
}));

const fetchMock = jest.fn();

const urlOf = (input: unknown) =>
  typeof input === 'string' ? input : (input as Request).url;

const WORK = {
  title: 'Fantastic Mr Fox',
  description: 'Mr. Fox steals food every night.',
  covers: [123],
  first_publish_date: '1970',
  authors: [{ author: { key: '/authors/OL34184A' } }],
};

function serveBook() {
  fetchMock.mockImplementation(async (input: unknown) => {
    const url = urlOf(input);
    if (url.includes('/works/OL45804W.json')) {
      return jsonResponse(WORK);
    }
    if (url.includes('/authors/OL34184A.json')) {
      return jsonResponse({ name: 'Roald Dahl' });
    }
    return jsonResponse({}, 404);
  });
}

beforeEach(() => {
  fetchMock.mockReset();
  globalThis.fetch = fetchMock as unknown as typeof fetch;
});

describe('DetailsScreen', () => {
  it('loads its own data from the work id in the route', async () => {
    serveBook();
    await renderWithProviders(<DetailsScreen />);

    expect(await screen.findByText('Fantastic Mr Fox')).toBeTruthy();
    expect(await screen.findByText('Roald Dahl')).toBeTruthy();
    expect(screen.getByText('Mr. Fox steals food every night.')).toBeTruthy();
    expect(urlOf(fetchMock.mock.calls[0][0])).toContain(
      '/works/OL45804W.json',
    );
  });

  it('adds the book to favourites and removes it again', async () => {
    serveBook();
    const { store } = await renderWithProviders(<DetailsScreen />);
    await screen.findByText('Fantastic Mr Fox');

    await fireEvent.press(screen.getByTestId('details-favourite'));
    expect(selectIsFavourite(store.getState(), 'OL45804W')).toBe(true);
    expect(screen.getByText('Saved to favourites')).toBeTruthy();

    await fireEvent.press(screen.getByTestId('details-favourite'));
    expect(selectIsFavourite(store.getState(), 'OL45804W')).toBe(false);
    expect(screen.getByText('Add to favourites')).toBeTruthy();
  });

  it('shows an error with a retry button when the book cannot be loaded', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({}, 500));
    await renderWithProviders(<DetailsScreen />);

    expect(await screen.findByTestId('error-view')).toBeTruthy();

    serveBook();
    await fireEvent.press(screen.getByText('Try again'));
    expect(await screen.findByText('Fantastic Mr Fox')).toBeTruthy();
  });
});
