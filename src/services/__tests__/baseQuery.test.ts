/**
 * SECURITY: the authenticated API layer must attach the token, refresh it
 * once on 401, and sign the user out (wiping the Keychain) when the
 * session can't be refreshed. It must never loop or start parallel refreshes.
 */
import * as Keychain from 'react-native-keychain';
import { authApi } from '../../features/auth/authApi';
import { sessionStarted } from '../../features/auth/authSlice';
import {
  __resetTokenCacheForTests,
  KEYCHAIN_SERVICE,
  loadTokens,
  saveTokens,
} from '../secure/tokenStorage';
import {
  EMILY,
  FAKE_ACCESS,
  FAKE_REFRESH,
  jsonResponse,
  makeTestStore,
} from '../../test-utils';

const mockKeychain = Keychain as unknown as typeof Keychain & {
  __clearKeychain: () => void;
};
const fetchMock = jest.fn();

function requestOf(call: unknown[]): Request {
  return call[0] as Request;
}

beforeEach(async () => {
  mockKeychain.__clearKeychain();
  __resetTokenCacheForTests();
  jest.clearAllMocks();
  fetchMock.mockReset();
  globalThis.fetch = fetchMock as unknown as typeof fetch;
  await saveTokens({ accessToken: FAKE_ACCESS, refreshToken: FAKE_REFRESH });
});

function signedInStore() {
  const store = makeTestStore();
  store.dispatch(sessionStarted(EMILY));
  return store;
}

describe('baseQueryWithReauth (security)', () => {
  it('sends the access token as a Bearer header over HTTPS', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(EMILY));
    const store = signedInStore();
    await store.dispatch(authApi.endpoints.me.initiate());

    const req = requestOf(fetchMock.mock.calls[0]);
    expect(req.url).toBe('https://dummyjson.com/auth/me');
    expect(req.headers.get('Authorization')).toBe(`Bearer ${FAKE_ACCESS}`);
  });

  it('on 401 refreshes once, saves the new tokens and retries', async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse({ message: 'Token Expired!' }, 401))
      .mockResolvedValueOnce(
        jsonResponse({
          accessToken: 'new-access',
          refreshToken: 'new-refresh',
        }),
      )
      .mockResolvedValueOnce(jsonResponse(EMILY));
    const store = signedInStore();

    const result = await store.dispatch(authApi.endpoints.me.initiate());

    expect(result.data).toEqual(EMILY);
    expect(requestOf(fetchMock.mock.calls[1]).url).toBe(
      'https://dummyjson.com/auth/refresh',
    );
    expect(
      requestOf(fetchMock.mock.calls[2]).headers.get('Authorization'),
    ).toBe('Bearer new-access');
    await expect(loadTokens()).resolves.toEqual({
      accessToken: 'new-access',
      refreshToken: 'new-refresh',
    });
    expect(store.getState().auth.status).toBe('signedIn');
  });

  it('when refresh fails, wipes the Keychain and signs the user out', async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse({ message: 'Token Expired!' }, 401))
      .mockResolvedValueOnce(
        jsonResponse({ message: 'Invalid refresh token' }, 403),
      );
    const store = signedInStore();

    await store.dispatch(authApi.endpoints.me.initiate());

    expect(Keychain.resetGenericPassword).toHaveBeenCalledWith({
      service: KEYCHAIN_SERVICE,
    });
    expect(store.getState().auth.status).toBe('signedOut');
    expect(store.getState().auth.user).toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(2); // no retry loop
  });

  it('runs only one refresh for several parallel 401s', async () => {
    let refreshCalls = 0;
    fetchMock.mockImplementation(async (req: Request) => {
      if (req.url.endsWith('/auth/refresh')) {
        refreshCalls += 1;
        return jsonResponse({
          accessToken: 'new-access',
          refreshToken: 'new-refresh',
        });
      }
      return req.headers.get('Authorization') === 'Bearer new-access'
        ? jsonResponse(EMILY)
        : jsonResponse({ message: 'Token Expired!' }, 401);
    });
    const store = signedInStore();

    await Promise.all([
      store.dispatch(
        authApi.endpoints.me.initiate(undefined, { forceRefetch: true }),
      ),
      store.dispatch(
        authApi.endpoints.me.initiate(undefined, { forceRefetch: true }),
      ),
      store.dispatch(
        authApi.endpoints.me.initiate(undefined, { forceRefetch: true }),
      ),
    ]);

    expect(refreshCalls).toBe(1);
  });

  it('does not try to refresh when the login request itself returns 401', async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse({ message: 'Invalid credentials' }, 401),
    );
    const store = makeTestStore();

    await store.dispatch(
      authApi.endpoints.login.initiate({
        username: 'emilys',
        password: 'wrongpass',
      }),
    );

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
