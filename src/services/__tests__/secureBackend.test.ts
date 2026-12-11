/**
 * SECURITY: whichever backend is active, the session goes to the OS secure
 * store (Keychain / Keystore), never to AsyncStorage.
 */
import type { SecureBackend } from '../secure/secureBackend';

type ExpoGlobal = { expo?: unknown };

function loadBackend(): SecureBackend {
  let backend!: SecureBackend;
  jest.isolateModules(() => {
    backend = require('../secure/secureBackend').getSecureBackend();
  });
  return backend;
}

afterEach(() => {
  delete (globalThis as ExpoGlobal).expo;
  jest.resetModules();
  jest.dontMock('expo-secure-store');
});

it('uses react-native-keychain in the React Native CLI build', () => {
  expect(loadBackend().name).toBe('keychain');
});

describe('in Expo Go (Expo runtime, no Keychain native module)', () => {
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
    (globalThis as ExpoGlobal).expo = {};
    jest.doMock('expo-secure-store', () => secureStore);
  });

  it('picks expo-secure-store before any Keychain call can fail', () => {
    expect(loadBackend().name).toBe('secure-store');
  });

  it('stores the session with device-only access and can remove it', async () => {
    const backend = loadBackend();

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
