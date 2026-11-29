/**
 * Smoke test: the whole app boots, finds no saved session in the Keychain
 * and lands on the Login screen.
 */
import React from 'react';
import { render, screen } from '@testing-library/react-native';
import App from '../App';

test('boots to the login screen when no session is saved', async () => {
  globalThis.fetch = jest.fn() as unknown as typeof fetch;
  await render(<App />);
  expect(await screen.findByText('Sign in')).toBeTruthy();
  expect(globalThis.fetch).not.toHaveBeenCalled();
});
