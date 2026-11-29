/** In-memory Keychain used by Jest. Mirrors the parts of the API we use. */
const store = new Map<string, { username: string; password: string }>();

export const ACCESSIBLE = {
  WHEN_UNLOCKED: 'AccessibleWhenUnlocked',
  WHEN_UNLOCKED_THIS_DEVICE_ONLY: 'AccessibleWhenUnlockedThisDeviceOnly',
};

export const setGenericPassword = jest.fn(
  async (
    username: string,
    password: string,
    options?: { service?: string },
  ) => {
    store.set(options?.service ?? 'default', { username, password });
    return { service: options?.service ?? 'default', storage: 'mock' };
  },
);

export const getGenericPassword = jest.fn(
  async (options?: { service?: string }) => {
    const item = store.get(options?.service ?? 'default');
    return item
      ? { ...item, service: options?.service ?? 'default', storage: 'mock' }
      : false;
  },
);

export const resetGenericPassword = jest.fn(
  async (options?: { service?: string }) => {
    store.delete(options?.service ?? 'default');
    return true;
  },
);

export function __clearKeychain() {
  store.clear();
}

export function __peekKeychain() {
  return new Map(store);
}
