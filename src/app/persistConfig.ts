import AsyncStorage from '@react-native-async-storage/async-storage';
import type { PersistConfig } from 'redux-persist';

/**
 * Only non-sensitive slices are saved to AsyncStorage:
 * - favourites (must survive restarts)
 * - settings (dark mode choice)
 * `auth` and the API caches are deliberately NOT persisted: tokens live in
 * the Keychain only.
 */
export const PERSISTED_SLICES = ['favourites', 'settings'] as const;

export function createPersistConfig<S>(): PersistConfig<S> {
  return {
    key: 'readlist-root',
    version: 1,
    storage: AsyncStorage,
    whitelist: [...PERSISTED_SLICES],
  };
}
