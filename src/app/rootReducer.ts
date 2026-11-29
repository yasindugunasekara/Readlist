import { combineReducers } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice';
import { authApi } from '../features/auth/authApi';
import { booksApi } from '../features/books/booksApi';
import favouritesReducer from '../features/favourites/favouritesSlice';
import settingsReducer from '../features/profile/settingsSlice';

export const rootReducer = combineReducers({
  auth: authReducer,
  favourites: favouritesReducer,
  settings: settingsReducer,
  [authApi.reducerPath]: authApi.reducer,
  [booksApi.reducerPath]: booksApi.reducer,
});

export type RootState = ReturnType<typeof rootReducer>;
