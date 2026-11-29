import { useCallback } from 'react';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { toggleFavourite, type FavouriteBook } from './favouritesSlice';

/** Favourite state + toggle shared by list cards and the Details screen. */
export function useFavourites() {
  const dispatch = useAppDispatch();
  const byId = useAppSelector(s => s.favourites.byId);

  const isFavourite = useCallback(
    (workId: string) => Boolean(byId[workId]),
    [byId],
  );
  const toggle = useCallback(
    (book: FavouriteBook) => dispatch(toggleFavourite(book)),
    [dispatch],
  );

  return { isFavourite, toggle };
}
