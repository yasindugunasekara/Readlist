/**
 * SECURITY + PERSISTENCE: only favourites and settings are written to
 * AsyncStorage. The auth slice (and therefore any user/session data) and
 * API caches must never be persisted.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { sessionStarted } from '../../features/auth/authSlice';
import { addFavourite } from '../../features/favourites/favouritesSlice';
import { themeModeChanged } from '../../features/profile/settingsSlice';
import { EMILY, FAKE_ACCESS } from '../../test-utils';
import { createPersistConfig, PERSISTED_SLICES } from '../persistConfig';
import { makeStore } from '../store';

const storage = AsyncStorage as typeof AsyncStorage & { __dump: () => string };

const dune = {
  workId: 'OL893415W',
  title: 'Dune',
  author: 'Frank Herbert',
  coverId: 11481354,
  year: '1965',
};

/** redux-persist only writes after the first rehydrate has finished. */
function bootstrapped(persistor: ReturnType<typeof makeStore>['persistor']) {
  return new Promise<void>(resolve => {
    if (persistor.getState().bootstrapped) {
      resolve();
      return;
    }
    const unsubscribe = persistor.subscribe(() => {
      if (persistor.getState().bootstrapped) {
        unsubscribe();
        resolve();
      }
    });
  });
}

afterEach(async () => {
  await AsyncStorage.clear();
});

it('whitelists only favourites and settings', () => {
  expect(createPersistConfig().whitelist).toEqual(['favourites', 'settings']);
  expect(PERSISTED_SLICES).not.toContain('auth');
});

it('saves favourites and the theme, but never the signed-in user or tokens', async () => {
  const { store, persistor } = makeStore();
  await bootstrapped(persistor);
  store.dispatch(
    sessionStarted({ ...EMILY, accessToken: FAKE_ACCESS } as typeof EMILY),
  );
  store.dispatch(addFavourite(dune));
  store.dispatch(themeModeChanged('dark'));
  await persistor.flush();

  const saved = storage.__dump();
  expect(saved).toContain('OL893415W');
  expect(saved).toContain('dark');
  expect(saved).not.toContain(FAKE_ACCESS);
  expect(saved).not.toContain('emily.johnson');
  expect(saved).not.toContain('"auth"');
  expect(saved).not.toContain('booksApi');
  persistor.pause();
});

it('restores favourites after an app restart', async () => {
  const first = makeStore();
  await bootstrapped(first.persistor);
  first.store.dispatch(addFavourite(dune));
  await first.persistor.flush();
  first.persistor.pause();

  // New store = cold start reading from the same AsyncStorage.
  const second = makeStore();
  await bootstrapped(second.persistor);

  expect(second.store.getState().favourites.byId.OL893415W?.title).toBe('Dune');
  expect(second.store.getState().auth.user).toBeNull();
  second.persistor.pause();
});
