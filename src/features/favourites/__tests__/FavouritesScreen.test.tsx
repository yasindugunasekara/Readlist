/**
 * Favourites tab (assignment: "add/remove from the list and Details;
 * a Favourites tab").
 */
import React from 'react';
import { fireEvent, screen } from '@testing-library/react-native';
import { makeTestStore, renderWithProviders } from '../../../test-utils';
import { addFavourite } from '../favouritesSlice';
import { selectFavouriteCount } from '../selectors';
import { FavouritesScreen } from '../screens/FavouritesScreen';

const navigation = { navigate: jest.fn() };

function renderFavourites(store = makeTestStore()) {
  return renderWithProviders(
    <FavouritesScreen
      navigation={navigation as never}
      route={{ key: 'FavouriteList', name: 'FavouriteList', params: undefined }}
    />,
    { store },
  );
}

const dune = {
  workId: 'OL893415W',
  title: 'Dune',
  author: 'Frank Herbert',
  coverId: null,
  year: '1965',
};
const fox = {
  workId: 'OL45804W',
  title: 'Fantastic Mr Fox',
  author: 'Roald Dahl',
  coverId: null,
  year: '1970',
};

beforeEach(() => jest.clearAllMocks());

describe('FavouritesScreen', () => {
  it('shows an empty state that leads back to the book list', async () => {
    await renderFavourites();

    expect(screen.getByText('No saved books yet')).toBeTruthy();
    await fireEvent.press(screen.getByText('Browse books'));
    expect(navigation.navigate).toHaveBeenCalledWith('HomeTab', {
      screen: 'BookList',
    });
  });

  it('lists saved books, newest first, with a count', async () => {
    const store = makeTestStore();
    store.dispatch(addFavourite(dune));
    store.dispatch(addFavourite(fox));
    await renderFavourites(store);

    expect(screen.getByText('2 saved books')).toBeTruthy();
    const titles = screen
      .getAllByText(/Dune|Fantastic Mr Fox/)
      .map(t => t.props.children);
    expect(titles).toEqual(['Fantastic Mr Fox', 'Dune']);
  });

  it('removes a book when its heart is tapped, and opens Details by id', async () => {
    const store = makeTestStore();
    store.dispatch(addFavourite(dune));
    store.dispatch(addFavourite(fox));
    await renderFavourites(store);

    await fireEvent.press(screen.getByTestId('book-card-OL893415W'));
    expect(navigation.navigate).toHaveBeenCalledWith('BookDetails', {
      workId: 'OL893415W',
    });

    await fireEvent.press(screen.getByTestId('favourite-OL893415W'));
    expect(selectFavouriteCount(store.getState())).toBe(1);
    expect(screen.queryByText('Dune')).toBeNull();
    expect(screen.getByText('Fantastic Mr Fox')).toBeTruthy();
  });
});
