import { createAsyncThunk } from '@reduxjs/toolkit';
import {
  clearTokens,
  loadTokens,
  saveTokens,
} from '../../services/secure/tokenStorage';
import { booksApi } from '../books/booksApi';
import { authApi } from './authApi';
import {
  loginFailed,
  profileUpdated,
  sessionStarted,
  signedOut,
  type AuthState,
} from './authSlice';
import { toUser, type LoginRequest } from './types';

export const INVALID_CREDENTIALS = 'Invalid username or password.';
export const NETWORK_ERROR =
  'Could not reach the server. Check your connection.';

type ThunkConfig = { state: { auth: AuthState }; rejectValue: string };

function isNetworkError(error: unknown) {
  const status = (error as { status?: unknown })?.status;
  return status === 'FETCH_ERROR' || status === 'TIMEOUT_ERROR';
}

/**
 * Logs in with DummyJSON, saves the tokens to the Keychain and stores only
 * the public profile in Redux. Errors are generic so they don't reveal
 * whether a username exists.
 */
export const login = createAsyncThunk<void, LoginRequest, ThunkConfig>(
  'auth/login',
  async (credentials, { dispatch, getState, rejectWithValue }) => {
    const lockedUntil = getState().auth.lockedUntil;
    if (lockedUntil && lockedUntil > Date.now()) {
      const seconds = Math.ceil((lockedUntil - Date.now()) / 1000);
      return rejectWithValue(`Too many attempts. Try again in ${seconds}s.`);
    }
    // The mutation result contains the tokens, so remove it from the Redux
    // store as soon as it has been read.
    const request = dispatch(authApi.endpoints.login.initiate(credentials));
    try {
      const data = await request.unwrap().finally(() => request.reset());
      await saveTokens({
        accessToken: data.accessToken,
        refreshToken: data.refreshToken,
      });
      dispatch(sessionStarted(toUser(data)));
    } catch (error) {
      if (isNetworkError(error)) {
        return rejectWithValue(NETWORK_ERROR);
      }
      dispatch(loginFailed({ now: Date.now() }));
      return rejectWithValue(INVALID_CREDENTIALS);
    }
  },
);

/** On launch: restore the session from the Keychain if it is still valid. */
export const bootstrapSession = createAsyncThunk<void, void, ThunkConfig>(
  'auth/bootstrap',
  async (_, { dispatch }) => {
    const tokens = await loadTokens();
    if (!tokens) {
      dispatch(signedOut());
      return;
    }
    const request = dispatch(
      authApi.endpoints.me.initiate(undefined, { forceRefetch: true }),
    );
    try {
      const user = await request.unwrap();
      dispatch(sessionStarted(toUser(user)));
    } catch {
      // The re-auth base query already cleared an expired session; a network
      // error also lands here, so sign out safely either way.
      await clearTokens();
      dispatch(signedOut());
    } finally {
      request.unsubscribe();
    }
  },
);

/** Clears the Keychain, the user and every cached API response. */
export const logout = createAsyncThunk<void, void, ThunkConfig>(
  'auth/logout',
  async (_, { dispatch }) => {
    await clearTokens();
    dispatch(authApi.util.resetApiState());
    dispatch(booksApi.util.resetApiState());
    dispatch(signedOut());
  },
);

export const WRONG_PASSWORD = 'Your current password is not correct.';
export const UPDATE_FAILED =
  'Could not save the change. Check your connection and try again.';

/** Saves a new email with DummyJSON, then updates the profile in Redux. */
export const changeEmail = createAsyncThunk<void, string, ThunkConfig>(
  'auth/changeEmail',
  async (email, { dispatch, getState, rejectWithValue }) => {
    const user = getState().auth.user;
    if (!user) {
      return rejectWithValue(UPDATE_FAILED);
    }
    const request = dispatch(
      authApi.endpoints.updateUser.initiate({ id: user.id, email }),
    );
    try {
      const updated = await request.unwrap();
      dispatch(profileUpdated({ email: updated.email ?? email }));
    } catch {
      return rejectWithValue(UPDATE_FAILED);
    } finally {
      request.reset();
    }
  },
);

/**
 * Checks the current password by signing in again (the new tokens are thrown
 * away, never stored), then sends the new password. Passwords are never kept
 * in Redux or logged.
 */
export const changePassword = createAsyncThunk<
  void,
  { currentPassword: string; newPassword: string },
  ThunkConfig
>(
  'auth/changePassword',
  async (
    { currentPassword, newPassword },
    { dispatch, getState, rejectWithValue },
  ) => {
    const user = getState().auth.user;
    if (!user) {
      return rejectWithValue(UPDATE_FAILED);
    }
    const check = dispatch(
      authApi.endpoints.login.initiate({
        username: user.username,
        password: currentPassword,
      }),
    );
    try {
      await check.unwrap();
    } catch (error) {
      return rejectWithValue(
        isNetworkError(error) ? NETWORK_ERROR : WRONG_PASSWORD,
      );
    } finally {
      check.reset();
    }
    const update = dispatch(
      authApi.endpoints.updateUser.initiate({
        id: user.id,
        password: newPassword,
      }),
    );
    try {
      await update.unwrap();
    } catch {
      return rejectWithValue(UPDATE_FAILED);
    } finally {
      update.reset();
    }
  },
);
