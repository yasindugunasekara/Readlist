import React from 'react';
import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import * as Keychain from 'react-native-keychain';
import { __resetTokenCacheForTests } from '../../../services/secure/tokenStorage';
import {
  EMILY,
  FAKE_ACCESS,
  FAKE_REFRESH,
  jsonResponse,
  renderWithProviders,
} from '../../../test-utils';
import { LoginScreen } from '../screens/LoginScreen';

const mockKeychain = Keychain as unknown as typeof Keychain & {
  __clearKeychain: () => void;
};
const fetchMock = jest.fn();
const navigation = { navigate: jest.fn() };

function renderLogin() {
  return renderWithProviders(
    <LoginScreen
      navigation={navigation as never}
      route={{ key: 'Login', name: 'Login', params: undefined }}
    />,
  );
}

beforeEach(() => {
  mockKeychain.__clearKeychain();
  __resetTokenCacheForTests();
  jest.clearAllMocks();
  fetchMock.mockReset();
  globalThis.fetch = fetchMock as unknown as typeof fetch;
});

describe('LoginScreen', () => {
  it('shows validation errors and does not call the API when the form is empty', async () => {
    await renderLogin();
    await fireEvent.press(screen.getByTestId('login-submit'));

    expect(await screen.findByText('Enter your username')).toBeTruthy();
    expect(screen.getByText('Enter your password')).toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('hides the password by default and lets the user reveal it', async () => {
    await renderLogin();
    const input = screen.getByTestId('login-password');
    expect(input.props.secureTextEntry).toBe(true);
    await fireEvent.press(screen.getByLabelText('Show password'));
    expect(screen.getByTestId('login-password').props.secureTextEntry).toBe(
      false,
    );
  });

  it('shows a generic error for wrong credentials', async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse({ message: 'Invalid credentials' }, 400),
    );
    await renderLogin();
    await fireEvent.changeText(screen.getByTestId('login-username'), 'emilys');
    await fireEvent.changeText(
      screen.getByTestId('login-password'),
      'wrongpass',
    );
    await fireEvent.press(screen.getByTestId('login-submit'));

    expect(
      await screen.findByText('Invalid username or password.'),
    ).toBeTruthy();
  });

  it('signs in with valid credentials', async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse({
        ...EMILY,
        accessToken: FAKE_ACCESS,
        refreshToken: FAKE_REFRESH,
      }),
    );
    const { store } = await renderLogin();
    await fireEvent.changeText(screen.getByTestId('login-username'), 'emilys');
    await fireEvent.changeText(
      screen.getByTestId('login-password'),
      'emilyspass',
    );
    await fireEvent.press(screen.getByTestId('login-submit'));

    await waitFor(() => expect(store.getState().auth.status).toBe('signedIn'));
    expect(store.getState().auth.user?.firstName).toBe('Emily');
  });
});
