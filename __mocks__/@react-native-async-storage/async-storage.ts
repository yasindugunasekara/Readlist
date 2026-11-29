/** In-memory AsyncStorage used by Jest. */
const data = new Map<string, string>();

const AsyncStorage = {
  getItem: jest.fn(async (key: string) => data.get(key) ?? null),
  setItem: jest.fn(async (key: string, value: string) => {
    data.set(key, value);
  }),
  removeItem: jest.fn(async (key: string) => {
    data.delete(key);
  }),
  getAllKeys: jest.fn(async () => [...data.keys()]),
  clear: jest.fn(async () => {
    data.clear();
  }),
  /** Test helper: every stored value joined, for "does it contain X" checks. */
  __dump: () => [...data.values()].join('\n'),
};

export default AsyncStorage;
