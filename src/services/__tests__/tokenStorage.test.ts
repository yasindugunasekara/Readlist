/**
 * SECURITY: the session must live only in the Keychain/Keystore, with
 * device-only accessibility, and must be removable on logout.
 */
import * as Keychain from 'react-native-keychain';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  __resetTokenCacheForTests,
  clearTokens,
  KEYCHAIN_SERVICE,
  loadTokens,
  saveTokens,
} from '../secure/tokenStorage';
import { FAKE_ACCESS, FAKE_REFRESH } from '../../test-utils';

const mockKeychain = Keychain as unknown as typeof Keychain & {
  __clearKeychain: () => void;
};
const tokens = { accessToken: FAKE_ACCESS, refreshToken: FAKE_REFRESH };

beforeEach(() => {
  mockKeychain.__clearKeychain();
  __resetTokenCacheForTests();
  jest.clearAllMocks();
});

describe('tokenStorage (security)', () => {
  it('stores tokens in the Keychain with this-device-only access', async () => {
    await saveTokens(tokens);
    expect(Keychain.setGenericPassword).toHaveBeenCalledWith(
      'session',
      JSON.stringify(tokens),
      expect.objectContaining({
        service: KEYCHAIN_SERVICE,
        accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
      }),
    );
  });

  it('never writes tokens to AsyncStorage', async () => {
    await saveTokens(tokens);
    await loadTokens();
    expect(AsyncStorage.setItem).not.toHaveBeenCalled();
  });

  it('reads the saved session back from the Keychain after a restart', async () => {
    await saveTokens(tokens);
    __resetTokenCacheForTests(); // simulate a cold start (empty memory)
    await expect(loadTokens()).resolves.toEqual(tokens);
  });

  it('returns null when nothing is saved', async () => {
    await expect(loadTokens()).resolves.toBeNull();
  });

  it('discards a corrupted Keychain entry instead of using it', async () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    await Keychain.setGenericPassword('session', '{not json', {
      service: KEYCHAIN_SERVICE,
    });
    await expect(loadTokens()).resolves.toBeNull();

    await Keychain.setGenericPassword(
      'session',
      JSON.stringify({ accessToken: '' }),
      {
        service: KEYCHAIN_SERVICE,
      },
    );
    await expect(loadTokens()).resolves.toBeNull();
    expect(Keychain.resetGenericPassword).toHaveBeenCalledWith({
      service: KEYCHAIN_SERVICE,
    });
    warn.mockRestore();
  });

  it('refuses to store an empty session', async () => {
    await expect(
      saveTokens({ accessToken: '', refreshToken: '' }),
    ).rejects.toThrow();
    expect(Keychain.setGenericPassword).not.toHaveBeenCalled();
  });

  it('clearTokens wipes both the Keychain entry and the memory copy', async () => {
    await saveTokens(tokens);
    await clearTokens();
    expect(Keychain.resetGenericPassword).toHaveBeenCalledWith({
      service: KEYCHAIN_SERVICE,
    });
    await expect(loadTokens()).resolves.toBeNull();
  });
});
