import { configureStore } from '@reduxjs/toolkit';
import { setupListeners } from '@reduxjs/toolkit/query';
import {
  FLUSH,
  PAUSE,
  PERSIST,
  persistReducer,
  persistStore,
  PURGE,
  REGISTER,
  REHYDRATE,
} from 'redux-persist';
import { authApi } from '../features/auth/authApi';
import { booksApi } from '../features/books/booksApi';
import { createPersistConfig } from './persistConfig';
import { rootReducer, RootState } from './rootReducer';

export function makeStore() {
  const persisted = persistReducer(
    createPersistConfig<RootState>(),
    rootReducer,
  );
  const store = configureStore({
    reducer: persisted,
    middleware: getDefault =>
      getDefault({
        serializableCheck: {
          ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
        },
      }).concat(authApi.middleware, booksApi.middleware),
  });
  const persistor = persistStore(store);
  setupListeners(store.dispatch);
  return { store, persistor };
}

export const { store, persistor } = makeStore();

export type AppStore = typeof store;
export type AppDispatch = AppStore['dispatch'];
export type { RootState };
