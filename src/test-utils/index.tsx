import React, { PropsWithChildren } from 'react';
import { configureStore } from '@reduxjs/toolkit';
import { render, RenderOptions } from '@testing-library/react-native';
import { Provider } from 'react-redux';
import { rootReducer, RootState } from '../app/rootReducer';
import { authApi } from '../features/auth/authApi';
import { booksApi } from '../features/books/booksApi';
import { ThemeProvider } from '../theme';

const liveStores: { dispatch: (action: unknown) => unknown }[] = [];

/** A real store (same reducers and API middleware) without persistence. */
export function makeTestStore(preloadedState?: Partial<RootState>) {
  const store = configureStore({
    reducer: rootReducer,
    preloadedState: preloadedState as RootState | undefined,
    middleware: getDefault =>
      getDefault().concat(authApi.middleware, booksApi.middleware),
  });
  liveStores.push(store);
  return store;
}

/**
 * Resets every test store's API state, which also clears RTK Query's
 * cache-removal timers so nothing fires after a test file finishes.
 */
export function cleanupTestStores() {
  for (const store of liveStores.splice(0)) {
    store.dispatch(authApi.util.resetApiState());
    store.dispatch(booksApi.util.resetApiState());
  }
}

export type TestStore = ReturnType<typeof makeTestStore>;

export async function renderWithProviders(
  ui: React.ReactElement,
  {
    store = makeTestStore(),
    ...options
  }: { store?: TestStore } & Omit<RenderOptions, 'wrapper'> = {},
) {
  function Wrapper({ children }: PropsWithChildren) {
    return (
      <Provider store={store}>
        <ThemeProvider mode="light">{children}</ThemeProvider>
      </Provider>
    );
  }
  const result = await render(ui, { wrapper: Wrapper, ...options });
  return { store, ...result };
}

/** Builds a fetch Response for mocked network calls. */
export function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

/** A JWT-shaped fake token, so redaction and leak checks are realistic. */
export const FAKE_ACCESS =
  'eyJhbGciOiJIUzI1NiJ9.eyJpZCI6MX0.access-signature-AAAA';
export const FAKE_REFRESH =
  'eyJhbGciOiJIUzI1NiJ9.eyJpZCI6MX0.refresh-signature-BBBB';

export const EMILY = {
  id: 1,
  username: 'emilys',
  firstName: 'Emily',
  lastName: 'Johnson',
  email: 'emily.johnson@x.dummyjson.com',
  image: 'https://dummyjson.com/icon/emilys/128',
};
