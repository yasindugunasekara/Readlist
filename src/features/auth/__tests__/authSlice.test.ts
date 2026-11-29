import reducer, {
  initialAuthState,
  lockoutCleared,
  LOCKOUT_MS,
  loginFailed,
  MAX_FAILED_ATTEMPTS,
  selectIsLocked,
  sessionExpired,
  sessionStarted,
  signedOut,
} from '../authSlice';
import { EMILY } from '../../../test-utils';

describe('authSlice', () => {
  it('starts in the bootstrapping state with no user', () => {
    expect(reducer(undefined, { type: '@@init' })).toEqual(initialAuthState);
  });

  it('sessionStarted signs in and resets failed attempts', () => {
    const failed = reducer(initialAuthState, loginFailed({ now: 0 }));
    const state = reducer(failed, sessionStarted(EMILY));
    expect(state.status).toBe('signedIn');
    expect(state.user).toEqual(EMILY);
    expect(state.failedAttempts).toBe(0);
  });

  it('signedOut and sessionExpired both remove the user', () => {
    const signedIn = reducer(initialAuthState, sessionStarted(EMILY));
    expect(reducer(signedIn, signedOut())).toMatchObject({
      status: 'signedOut',
      user: null,
    });
    expect(reducer(signedIn, sessionExpired())).toMatchObject({
      status: 'signedOut',
      user: null,
    });
  });

  it(`locks for ${
    LOCKOUT_MS / 1000
  }s after ${MAX_FAILED_ATTEMPTS} failures`, () => {
    let state = initialAuthState;
    for (let i = 0; i < MAX_FAILED_ATTEMPTS - 1; i++) {
      state = reducer(state, loginFailed({ now: 1000 }));
    }
    expect(state.lockedUntil).toBeNull();

    state = reducer(state, loginFailed({ now: 1000 }));
    expect(state.lockedUntil).toBe(1000 + LOCKOUT_MS);
    expect(selectIsLocked({ auth: state }, 1000 + LOCKOUT_MS - 1)).toBe(true);
    expect(selectIsLocked({ auth: state }, 1000 + LOCKOUT_MS)).toBe(false);

    expect(reducer(state, lockoutCleared()).lockedUntil).toBeNull();
  });
});
