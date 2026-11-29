import { createSelector } from '@reduxjs/toolkit';
import type { FavouritesState } from './favouritesSlice';

type WithFavourites = { favourites: FavouritesState };

const selectState = (s: WithFavourites) => s.favourites;

export const selectFavouriteList = createSelector([selectState], f =>
  f.ids.map(id => f.byId[id]).filter(Boolean),
);

export const selectFavouriteCount = (s: WithFavourites) =>
  s.favourites.ids.length;

export const selectIsFavourite = (s: WithFavourites, workId: string) =>
  Boolean(s.favourites.byId[workId]);
