import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { User } from './types';

export const MAX_FAILED_ATTEMPTS = 5;
export const LOCKOUT_MS = 30_000;

export type AuthStatus = 'bootstrapping' | 'signedOut' | 'signedIn';

export interface AuthState {
  status: AuthStatus;
  user: User | null;
  failedAttempts: number;
  /** Epoch ms until which the login button is locked, or null. */
  lockedUntil: number | null;
}

export const initialAuthState: AuthState = {
  status: 'bootstrapping',
  user: null,
  failedAttempts: 0,
  lockedUntil: null,
};

/**
 * Auth state holds the signed-in user's public profile only. Tokens live in
 * the Keychain (see services/secure/tokenStorage.ts) and this slice is not
 * persisted.
 */
const authSlice = createSlice({
  name: 'auth',
  initialState: initialAuthState,
  reducers: {
    sessionStarted(state, action: PayloadAction<User>) {
      state.status = 'signedIn';
      state.user = action.payload;
      state.failedAttempts = 0;
      state.lockedUntil = null;
    },
    /** Profile edits (a new email or name) after the server accepts them. */
    profileUpdated(
      state,
      action: PayloadAction<
        Partial<Pick<User, 'email' | 'firstName' | 'lastName'>>
      >,
    ) {
      if (state.user) {
        Object.assign(state.user, action.payload);
      }
    },
    signedOut(state) {
      state.status = 'signedOut';
      state.user = null;
    },
    /** Dispatched by the API layer when the session can't be refreshed. */
    sessionExpired(state) {
      state.status = 'signedOut';
      state.user = null;
    },
    loginFailed(state, action: PayloadAction<{ now: number }>) {
      state.failedAttempts += 1;
      if (state.failedAttempts >= MAX_FAILED_ATTEMPTS) {
        state.lockedUntil = action.payload.now + LOCKOUT_MS;
        state.failedAttempts = 0;
      }
    },
    lockoutCleared(state) {
      state.lockedUntil = null;
    },
  },
});

export const {
  sessionStarted,
  profileUpdated,
  signedOut,
  sessionExpired,
  loginFailed,
  lockoutCleared,
} = authSlice.actions;
export default authSlice.reducer;

type WithAuth = { auth: AuthState };
export const selectAuthStatus = (s: WithAuth) => s.auth.status;
export const selectUser = (s: WithAuth) => s.auth.user;
export const selectLockedUntil = (s: WithAuth) => s.auth.lockedUntil;
export const selectIsLocked = (s: WithAuth, now: number) =>
  s.auth.lockedUntil !== null && s.auth.lockedUntil > now;
