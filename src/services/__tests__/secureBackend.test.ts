/**
 * SECURITY: whichever backend is active, the session goes to the OS secure
 * store (Keychain / Keystore), never to AsyncStorage.
 */
import type { SecureBackend } from '../secure/secureBackend';

function loadBackend(): SecureBackend {
  let backend!: SecureBackend;
  jest.isolateModules(() => {
    backend = require('../secure/secureBackend').getSecureBackend();
  });
  return backend;
}

afterEach(() => {
  jest.resetModules();
  jest.dontMock('react-native-keychain');
  jest.dontMock('expo-secure-store');
});

it('uses react-native-keychain when its native module is linked', () => {
  expect(loadBackend().name).toBe('keychain');
});

describe('in Expo Go (no Keychain native module)', () => {
  const store = new Map<string, string>();
  const secureStore = {
    WHEN_UNLOCKED_THIS_DEVICE_ONLY: 'device-only',
    setItemAsync: jest.fn(async (k: string, v: string) => {
      store.set(k, v);
    }),
    getItemAsync: jest.fn(async (k: string) => store.get(k) ?? null),
    deleteItemAsync: jest.fn(async (k: string) => {
      store.delete(k);
    }),
  };

  beforeEach(() => {
    store.clear();
    jest.spyOn(console, 'warn').mockImplementation(() => {});
    jest.doMock('react-native-keychain', () => {
      throw new Error("TurboModuleRegistry: 'RNKeychainManager' not found");
    });
    jest.doMock('expo-secure-store', () => secureStore);
  });

  it('falls back to expo-secure-store with device-only access', async () => {
    const backend = loadBackend();
    expect(backend.name).toBe('secure-store');

    await backend.set('com.readlist.auth', 'secret');
    expect(secureStore.setItemAsync).toHaveBeenCalledWith(
      'com.readlist.auth.session',
      'secret',
      { keychainAccessible: 'device-only' },
    );
    await expect(backend.get('com.readlist.auth')).resolves.toBe('secret');

    await backend.remove('com.readlist.auth');
    await expect(backend.get('com.readlist.auth')).resolves.toBeNull();
  });
});
