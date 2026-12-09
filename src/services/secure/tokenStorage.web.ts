import { logger } from '../../utils/logger';

/**
 * Web preview only. Browsers have no Keychain/Keystore, so tokens are kept in
 * sessionStorage (cleared when the tab closes). The Android/iOS app uses
 * tokenStorage.ts with react-native-keychain.
 */
export const KEYCHAIN_SERVICE = 'com.readlist.auth';
const STORAGE_KEY = `${KEYCHAIN_SERVICE}.session`;

export interface SessionTokens {
  accessToken: string;
  refreshToken: string;
}

/** The project's tsconfig has no DOM types, so describe the bit we use. */
interface WebStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}
const storage = (globalThis as unknown as { sessionStorage: WebStorage })
  .sessionStorage;

let cache: SessionTokens | null = null;

function isTokens(value: unknown): value is SessionTokens {
  const v = value as SessionTokens | null;
  return (
    !!v &&
    typeof v.accessToken === 'string' &&
    v.accessToken.length > 0 &&
    typeof v.refreshToken === 'string' &&
    v.refreshToken.length > 0
  );
}

export async function saveTokens(tokens: SessionTokens): Promise<void> {
  if (!isTokens(tokens)) {
    throw new Error('Refusing to store an invalid session');
  }
  storage.setItem(STORAGE_KEY, JSON.stringify(tokens));
  cache = tokens;
}

export async function loadTokens(): Promise<SessionTokens | null> {
  if (cache) {
    return cache;
  }
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const parsed: unknown = JSON.parse(raw);
    if (!isTokens(parsed)) {
      await clearTokens();
      return null;
    }
    cache = parsed;
    return parsed;
  } catch (error) {
    logger.warn('Could not read the saved session', error);
    return null;
  }
}

export async function clearTokens(): Promise<void> {
  cache = null;
  storage.removeItem(STORAGE_KEY);
}

/** Test helper: forget the in-memory copy. */
export function __resetTokenCacheForTests() {
  cache = null;
}
