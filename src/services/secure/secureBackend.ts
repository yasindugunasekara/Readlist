import { TurboModuleRegistry } from 'react-native';

/**
 * A tiny key/value interface over the OS secure store
 * (iOS Keychain / Android Keystore). Both backends below are hardware-backed;
 * neither writes to AsyncStorage.
 */
export interface SecureBackend {
  name: 'keychain' | 'secure-store';
  set(service: string, value: string): Promise<void>;
  get(service: string): Promise<string | null>;
  remove(service: string): Promise<void>;
}

const ACCOUNT = 'session';

/** The release app (React Native CLI build): react-native-keychain. */
function keychainBackend(): SecureBackend {
  const Keychain =
    require('react-native-keychain') as typeof import('react-native-keychain');
  return {
    name: 'keychain',
    async set(service, value) {
      await Keychain.setGenericPassword(ACCOUNT, value, {
        service,
        accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
      });
    },
    async get(service) {
      const result = await Keychain.getGenericPassword({ service });
      return result ? result.password : null;
    },
    async remove(service) {
      await Keychain.resetGenericPassword({ service });
    },
  };
}

/**
 * Live preview in Expo Go, which cannot load custom native modules such as
 * react-native-keychain. expo-secure-store also uses Keychain / Keystore.
 */
function secureStoreBackend(): SecureBackend {
  const SecureStore =
    require('expo-secure-store') as typeof import('expo-secure-store');
  // SecureStore keys allow only [A-Za-z0-9._-].
  const key = (service: string) => `${service}.${ACCOUNT}`;
  return {
    name: 'secure-store',
    async set(service, value) {
      await SecureStore.setItemAsync(key(service), value, {
        keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
      });
    },
    get: service => SecureStore.getItemAsync(key(service)),
    remove: service => SecureStore.deleteItemAsync(key(service)),
  };
}

/**
 * True inside Expo Go: the Expo runtime is present (`globalThis.expo`) but
 * react-native-keychain's native module is not. We check this up front
 * because a failed `require` cannot be relied on: Expo's Babel preset loads
 * imports lazily, so the missing module would only throw on the first
 * Keychain call. The CLI build has no Expo runtime, and neither does Jest.
 */
export function isExpoGoWithoutKeychain(): boolean {
  const hasExpoRuntime =
    typeof (globalThis as { expo?: unknown }).expo !== 'undefined';
  return hasExpoRuntime && TurboModuleRegistry.get('RNKeychainManager') == null;
}

let backend: SecureBackend | null = null;

export function getSecureBackend(): SecureBackend {
  if (!backend) {
    backend = isExpoGoWithoutKeychain()
      ? secureStoreBackend()
      : keychainBackend();
  }
  return backend;
}
