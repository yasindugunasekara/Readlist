import * as Keychain from 'react-native-keychain';
import { booksApi } from '../../books/booksApi';
import { MAX_FAILED_ATTEMPTS } from '../authSlice';
import {
  bootstrapSession,
  INVALID_CREDENTIALS,
  login,
  logout,
  NETWORK_ERROR,
} from '../authThunks';
import {
  __resetTokenCacheForTests,
  KEYCHAIN_SERVICE,
  loadTokens,
  saveTokens,
} from '../../../services/secure/tokenStorage';
import {
  EMILY,
  FAKE_ACCESS,
  FAKE_REFRESH,
  jsonResponse,
  makeTestStore,
} from '../../../test-utils';

const mockKeychain = Keychain as unknown as typeof Keychain & {
  __clearKeychain: () => void;
};
const fetchMock = jest.fn();
const credentials = { username: 'emilys', password: 'emilyspass' };

beforeEach(() => {
  mockKeychain.__clearKeychain();
  __resetTokenCacheForTests();
  jest.clearAllMocks();
  fetchMock.mockReset();
  globalThis.fetch = fetchMock as unknown as typeof fetch;
});

describe('login', () => {
  it('saves tokens in the Keychain and keeps only the public profile in Redux', async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse({
        ...EMILY,
        accessToken: FAKE_ACCESS,
        refreshToken: FAKE_REFRESH,
      }),
    );
    const store = makeTestStore();

    await store.dispatch(login(credentials));

    const { auth } = store.getState();
    expect(auth.status).toBe('signedIn');
    expect(auth.user?.firstName).toBe('Emily');
    expect(JSON.stringify(auth)).not.toContain(FAKE_ACCESS);
    expect(JSON.stringify(auth)).not.toContain(FAKE_REFRESH);
    await expect(loadTokens()).resolves.toEqual({
      accessToken: FAKE_ACCESS,
      refreshToken: FAKE_REFRESH,
    });
  });

  it('security: never keeps the password or tokens in the API cache', async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse({
        ...EMILY,
        accessToken: FAKE_ACCESS,
        refreshToken: FAKE_REFRESH,
      }),
    );
    const store = makeTestStore();
    await store.dispatch(login(credentials));
    // The thunk resets the login mutation, so the whole Redux state (the
    // API cache included) holds neither the password nor the tokens.
    const wholeState = JSON.stringify(store.getState());
    expect(wholeState).not.toContain('emilyspass');
    expect(wholeState).not.toContain(FAKE_ACCESS);
    expect(wholeState).not.toContain(FAKE_REFRESH);
  });

  it('shows a generic message for wrong credentials and counts the failure', async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse({ message: 'Invalid credentials' }, 400),
    );
    const store = makeTestStore();

    const result = await store.dispatch(
      login({ ...credentials, password: 'wrongpass' }),
    );

    expect(result.payload).toBe(INVALID_CREDENTIALS);
    expect(store.getState().auth.failedAttempts).toBe(1);
    expect(Keychain.setGenericPassword).not.toHaveBeenCalled();
  });

  it('reports network problems separately and does not count them', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('Network request failed'));
    const store = makeTestStore();

    const result = await store.dispatch(login(credentials));

    expect(result.payload).toBe(NETWORK_ERROR);
    expect(store.getState().auth.failedAttempts).toBe(0);
  });

  it(`security: locks login after ${MAX_FAILED_ATTEMPTS} failures without calling the API`, async () => {
    fetchMock.mockImplementation(async () =>
      jsonResponse({ message: 'Invalid credentials' }, 400),
    );
    const store = makeTestStore();

    for (let i = 0; i < MAX_FAILED_ATTEMPTS; i++) {
      await store.dispatch(login({ ...credentials, password: `wrong${i}xx` }));
    }
    expect(store.getState().auth.lockedUntil).not.toBeNull();

    fetchMock.mockClear();
    const result = await store.dispatch(login(credentials));
    expect(result.payload).toMatch(/Too many attempts/);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe('bootstrapSession', () => {
  it('signs out immediately when no session is saved', async () => {
    const store = makeTestStore();
    await store.dispatch(bootstrapSession());
    expect(store.getState().auth.status).toBe('signedOut');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('restores the user from a saved, valid session', async () => {
    await saveTokens({ accessToken: FAKE_ACCESS, refreshToken: FAKE_REFRESH });
    fetchMock.mockResolvedValueOnce(jsonResponse(EMILY));
    const store = makeTestStore();

    await store.dispatch(bootstrapSession());

    expect(store.getState().auth.status).toBe('signedIn');
    expect(store.getState().auth.user?.username).toBe('emilys');
  });

  it('security: clears an expired session that cannot be refreshed', async () => {
    await saveTokens({ accessToken: FAKE_ACCESS, refreshToken: FAKE_REFRESH });
    fetchMock
      .mockResolvedValueOnce(jsonResponse({ message: 'Token Expired!' }, 401))
      .mockResolvedValueOnce(
        jsonResponse({ message: 'Refresh token expired' }, 403),
      );
    const store = makeTestStore();

    await store.dispatch(bootstrapSession());

    expect(store.getState().auth.status).toBe('signedOut');
    await expect(loadTokens()).resolves.toBeNull();
  });
});

describe('logout (security)', () => {
  it('wipes the Keychain, the user and every cached API response', async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse({
        ...EMILY,
        accessToken: FAKE_ACCESS,
        refreshToken: FAKE_REFRESH,
      }),
    );
    const store = makeTestStore();
    await store.dispatch(login(credentials));
    fetchMock.mockResolvedValueOnce(
      jsonResponse({ title: 'Dune', key: '/works/OL893415W' }),
    );
    await store.dispatch(booksApi.endpoints.getBook.initiate('OL893415W'));
    expect(Object.keys(store.getState().booksApi.queries)).not.toHaveLength(0);

    await store.dispatch(logout());

    expect(Keychain.resetGenericPassword).toHaveBeenCalledWith({
      service: KEYCHAIN_SERVICE,
    });
    await expect(loadTokens()).resolves.toBeNull();
    expect(store.getState().auth.user).toBeNull();
    expect(store.getState().auth.status).toBe('signedOut');
    expect(Object.keys(store.getState().booksApi.queries)).toHaveLength(0);
    expect(Object.keys(store.getState().authApi.queries)).toHaveLength(0);
  });
});
