/**
 * The whole app, end to end in Jest (assignment: "On success, navigate to
 * Home and show the user's name", "Logout clears the session", separate
 * auth flow). Only the network is mocked.
 */
import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';
import * as Keychain from 'react-native-keychain';
import App from '../App';
import { persistor } from '../src/app/store';
import { __resetTokenCacheForTests } from '../src/services/secure/tokenStorage';
import {
  EMILY,
  FAKE_ACCESS,
  FAKE_REFRESH,
  jsonResponse,
} from '../src/test-utils';

const mockKeychain = Keychain as unknown as typeof Keychain & {
  __clearKeychain: () => void;
  __peekKeychain: () => Map<string, { password: string }>;
};
const fetchMock = jest.fn();

/** Everything saved in the (mock) Keychain, as one string. */
const keychainText = () =>
  [...mockKeychain.__peekKeychain().values()].map(v => v.password).join();

const urlOf = (input: unknown) =>
  typeof input === 'string' ? input : (input as Request).url;

beforeEach(() => {
  mockKeychain.__clearKeychain();
  __resetTokenCacheForTests();
  fetchMock.mockReset();
  fetchMock.mockImplementation(async (input: unknown) => {
    const url = urlOf(input);
    if (url.endsWith('/auth/login')) {
      return jsonResponse({
        ...EMILY,
        accessToken: FAKE_ACCESS,
        refreshToken: FAKE_REFRESH,
      });
    }
    if (url.includes('openlibrary.org/search.json')) {
      return jsonResponse({
        numFound: 1,
        docs: [{ key: '/works/OL1W', title: 'Book 1' }],
      });
    }
    return jsonResponse({}, 404);
  });
  globalThis.fetch = fetchMock as unknown as typeof fetch;
});

afterEach(async () => {
  await persistor.purge();
});

test('signs in, shows Home with the user name, then signs out back to Login', async () => {
  await render(<App />);

  // Auth flow: no saved session, so the Login screen is shown.
  await screen.findByText('Sign in');
  await fireEvent.changeText(screen.getByTestId('login-username'), 'emilys');
  await fireEvent.changeText(
    screen.getByTestId('login-password'),
    'emilyspass',
  );
  await fireEvent.press(screen.getByTestId('login-submit'));

  // Home with the user's name, and the token saved in the Keychain.
  expect(await screen.findByText('Emily')).toBeTruthy();
  expect(await screen.findByText('Book 1')).toBeTruthy();
  expect(screen.queryByTestId('login-submit')).toBeNull();
  expect(keychainText()).toContain(FAKE_ACCESS);

  // Logout from Profile clears the Keychain and returns to Login.
  await fireEvent.press(screen.getByText('Profile'));
  await fireEvent.press(await screen.findByTestId('logout'));

  expect(await screen.findByTestId('login-submit')).toBeTruthy();
  expect(keychainText()).toBe('');
});
