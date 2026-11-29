import reducer, {
  addFavourite,
  FavouriteBook,
  initialFavouritesState,
  removeFavourite,
  toggleFavourite,
} from '../favouritesSlice';
import { selectFavouriteList, selectIsFavourite } from '../selectors';

const dune: FavouriteBook = {
  workId: 'OL893415W',
  title: 'Dune',
  author: 'Frank Herbert',
  coverId: 1,
  year: '1965',
};
const hobbit: FavouriteBook = {
  workId: 'OL262758W',
  title: 'The Hobbit',
  author: 'J.R.R. Tolkien',
  coverId: null,
  year: '1937',
};

describe('favouritesSlice', () => {
  it('adds books newest first', () => {
    let state = reducer(initialFavouritesState, addFavourite(dune));
    state = reducer(state, addFavourite(hobbit));
    expect(
      selectFavouriteList({ favourites: state }).map(b => b.title),
    ).toEqual(['The Hobbit', 'Dune']);
  });

  it('never stores the same book twice', () => {
    let state = reducer(initialFavouritesState, addFavourite(dune));
    state = reducer(state, addFavourite({ ...dune, title: 'Dune (updated)' }));
    expect(state.ids).toEqual(['OL893415W']);
    expect(state.byId.OL893415W.title).toBe('Dune (updated)');
  });

  it('removes a book', () => {
    let state = reducer(initialFavouritesState, addFavourite(dune));
    state = reducer(state, removeFavourite('OL893415W'));
    expect(state).toEqual(initialFavouritesState);
  });

  it('toggle adds then removes', () => {
    let state = reducer(initialFavouritesState, toggleFavourite(dune));
    expect(selectIsFavourite({ favourites: state }, dune.workId)).toBe(true);
    state = reducer(state, toggleFavourite(dune));
    expect(selectIsFavourite({ favourites: state }, dune.workId)).toBe(false);
    expect(state.ids).toHaveLength(0);
  });
});
