import { createSlice, PayloadAction } from '@reduxjs/toolkit';

/** The small snapshot saved for a favourite, enough to render its card offline. */
export interface FavouriteBook {
  workId: string;
  title: string;
  author: string;
  coverId: number | null;
  year: string | null;
}

export interface FavouritesState {
  /** Newest first. */
  ids: string[];
  byId: Record<string, FavouriteBook>;
}

export const initialFavouritesState: FavouritesState = { ids: [], byId: {} };

const favouritesSlice = createSlice({
  name: 'favourites',
  initialState: initialFavouritesState,
  reducers: {
    addFavourite(state, action: PayloadAction<FavouriteBook>) {
      const book = action.payload;
      if (!state.byId[book.workId]) {
        state.ids.unshift(book.workId);
      }
      state.byId[book.workId] = book;
    },
    removeFavourite(state, action: PayloadAction<string>) {
      const id = action.payload;
      delete state.byId[id];
      state.ids = state.ids.filter(x => x !== id);
    },
    toggleFavourite(state, action: PayloadAction<FavouriteBook>) {
      const book = action.payload;
      if (state.byId[book.workId]) {
        delete state.byId[book.workId];
        state.ids = state.ids.filter(x => x !== book.workId);
      } else {
        state.ids.unshift(book.workId);
        state.byId[book.workId] = book;
      }
    },
  },
});

export const { addFavourite, removeFavourite, toggleFavourite } =
  favouritesSlice.actions;
export default favouritesSlice.reducer;
