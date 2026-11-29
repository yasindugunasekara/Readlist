import * as Keychain from 'react-native-keychain';
import { logger } from '../../utils/logger';

/**
 * The only place auth tokens are stored: the iOS Keychain / Android Keystore
 * via react-native-keychain. Tokens are never written to AsyncStorage,
 * Redux persist or logs.
 */
export const KEYCHAIN_SERVICE = 'com.readlist.auth';
const KEYCHAIN_USER = 'session';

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
  await Keychain.setGenericPassword(KEYCHAIN_USER, JSON.stringify(tokens), {
    service: KEYCHAIN_SERVICE,
    accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
  });
  cache = tokens;
}

export async function loadTokens(): Promise<SessionTokens | null> {
  if (cache) {
    return cache;
  }
  try {
    const result = await Keychain.getGenericPassword({
      service: KEYCHAIN_SERVICE,
    });
    if (!result) {
      return null;
    }
    const parsed: unknown = JSON.parse(result.password);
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
  await Keychain.resetGenericPassword({ service: KEYCHAIN_SERVICE });
}

/** Test helper: forget the in-memory copy. */
export function __resetTokenCacheForTests() {
  cache = null;
}
