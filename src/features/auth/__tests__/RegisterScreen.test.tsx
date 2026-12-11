import React from 'react';
import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { jsonResponse, renderWithProviders } from '../../../test-utils';
import { RegisterScreen } from '../screens/RegisterScreen';

const fetchMock = jest.fn();
const navigation = { navigate: jest.fn(), goBack: jest.fn() };

const valid = {
  firstName: 'Test',
  lastName: 'Reader',
  username: 'test_reader1',
  email: 'test.reader@example.com',
  password: 'reading123',
  confirmPassword: 'reading123',
};

function renderRegister() {
  return renderWithProviders(
    <RegisterScreen
      navigation={navigation as never}
      route={{ key: 'Register', name: 'Register', params: undefined }}
    />,
  );
}

async function fill(values: Partial<typeof valid>) {
  for (const [name, value] of Object.entries(values)) {
    await fireEvent.changeText(screen.getByTestId(`register-${name}`), value);
  }
}

beforeEach(() => {
  jest.clearAllMocks();
  fetchMock.mockReset();
  globalThis.fetch = fetchMock as unknown as typeof fetch;
});

describe('RegisterScreen', () => {
  it('shows an error for every empty field and does not call the API', async () => {
    await renderRegister();
    await fireEvent.press(screen.getByTestId('register-submit'));

    expect(await screen.findByText('Enter your first name')).toBeTruthy();
    expect(screen.getByText('Enter your last name')).toBeTruthy();
    expect(screen.getByText('Enter your username')).toBeTruthy();
    expect(screen.getByText('Enter your email')).toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('tells the user when the passwords do not match', async () => {
    await renderRegister();
    await fill({ ...valid, confirmPassword: 'reading124' });
    await fireEvent.press(screen.getByTestId('register-submit'));

    expect(await screen.findByText('Passwords do not match')).toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('creates the account and opens Login with the new username', async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse({ id: 209, ...valid, confirmPassword: undefined }, 201),
    );
    await renderRegister();
    await fill(valid);
    await fireEvent.press(screen.getByTestId('register-submit'));

    await waitFor(() =>
      expect(navigation.navigate).toHaveBeenCalledWith('Login', {
        registeredUsername: 'test_reader1',
      }),
    );
    const request = fetchMock.mock.calls[0][0] as Request;
    expect(request.method).toBe('POST');
    expect(request.url).toMatch(/\/users\/add$/);
    // confirmPassword is only for the form; it must not be sent.
    expect(await request.json()).toEqual({
      firstName: 'Test',
      lastName: 'Reader',
      username: 'test_reader1',
      email: 'test.reader@example.com',
      password: 'reading123',
    });
  });

  it('shows a clear error and stays on the screen when the server fails', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({ message: 'down' }, 500));
    await renderRegister();
    await fill(valid);
    await fireEvent.press(screen.getByTestId('register-submit'));

    expect(
      await screen.findByText(
        'Could not create the account. Check your connection and try again.',
      ),
    ).toBeTruthy();
    expect(navigation.navigate).not.toHaveBeenCalled();
  });
});
