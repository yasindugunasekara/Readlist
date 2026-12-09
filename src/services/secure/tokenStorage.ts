import { logger } from '../../utils/logger';
import { getSecureBackend } from './secureBackend';

/**
 * The only place auth tokens are stored: the iOS Keychain / Android Keystore
 * (react-native-keychain in the app build, expo-secure-store in Expo Go; see
 * secureBackend.ts). Tokens are never written to AsyncStorage, Redux persist
 * or logs.
 */
export const KEYCHAIN_SERVICE = 'com.readlist.auth';

export interface SessionTokens {
  accessToken: string;
  refreshToken: string;
}

/** In-memory copy so each request does not hit the Keychain. */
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
  await getSecureBackend().set(KEYCHAIN_SERVICE, JSON.stringify(tokens));
  cache = tokens;
}

export async function loadTokens(): Promise<SessionTokens | null> {
  if (cache) {
    return cache;
  }
  try {
    const raw = await getSecureBackend().get(KEYCHAIN_SERVICE);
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
  await getSecureBackend().remove(KEYCHAIN_SERVICE);
}

/** Test helper: forget the in-memory copy. */
export function __resetTokenCacheForTests() {
  cache = null;
}
