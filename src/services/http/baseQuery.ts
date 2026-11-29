import {
  BaseQueryFn,
  FetchArgs,
  fetchBaseQuery,
  FetchBaseQueryError,
} from '@reduxjs/toolkit/query';
import { sessionExpired } from '../../features/auth/authSlice';
import { config } from '../config';
import { clearTokens, loadTokens, saveTokens } from '../secure/tokenStorage';
import type { RefreshResponse } from '../../features/auth/types';

/** Endpoints that must never trigger a refresh (avoids loops). */
const NO_REFRESH = ['/auth/login', '/auth/refresh', '/users/add'];

const rawBaseQuery = fetchBaseQuery({
  baseUrl: config.authBaseUrl,
  timeout: config.requestTimeoutMs,
  prepareHeaders: async headers => {
    const tokens = await loadTokens();
    if (tokens) {
      headers.set('Authorization', `Bearer ${tokens.accessToken}`);
    }
    headers.set('Content-Type', 'application/json');
    return headers;
  },
});

/** Only one refresh runs at a time; concurrent 401s wait for the same one. */
let refreshInFlight: Promise<boolean> | null = null;

async function refreshSession(
  api: Parameters<BaseQueryFn>[1],
  extraOptions: object,
): Promise<boolean> {
  const tokens = await loadTokens();
  if (!tokens) {
    return false;
  }
  const result = await rawBaseQuery(
    {
      url: '/auth/refresh',
      method: 'POST',
      body: {
        refreshToken: tokens.refreshToken,
        expiresInMins: config.sessionMinutes,
      },
    },
    api,
    extraOptions,
  );
  const data = result.data as RefreshResponse | undefined;
  if (data?.accessToken && data.refreshToken) {
    await saveTokens({
      accessToken: data.accessToken,
      refreshToken: data.refreshToken,
    });
    return true;
  }
  return false;
}

function urlOf(args: string | FetchArgs) {
  return typeof args === 'string' ? args : args.url;
}

/**
 * DummyJSON base query with re-authentication: on a 401 it refreshes the
 * access token once and retries; if that fails it clears the Keychain and
 * signs the user out.
 */
export const baseQueryWithReauth: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  let result = await rawBaseQuery(args, api, extraOptions);

  if (result.error?.status !== 401 || NO_REFRESH.includes(urlOf(args))) {
    return result;
  }

  if (!refreshInFlight) {
    refreshInFlight = refreshSession(api, extraOptions).finally(() => {
      refreshInFlight = null;
    });
  }
  const refreshed = await refreshInFlight;

  if (refreshed) {
    result = await rawBaseQuery(args, api, extraOptions);
  } else {
    await clearTokens();
    api.dispatch(sessionExpired());
  }
  return result;
};
