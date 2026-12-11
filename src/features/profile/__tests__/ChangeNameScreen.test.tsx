import React from 'react';
import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { sessionStarted } from '../../auth/authSlice';
import {
  EMILY,
  jsonResponse,
  makeTestStore,
  renderWithProviders,
} from '../../../test-utils';
import { ChangeNameScreen } from '../screens/ChangeNameScreen';
import { selectDisplayName } from '../selectors';

const fetchMock = jest.fn();
const navigation = { goBack: jest.fn() };

async function renderScreen() {
  const store = makeTestStore();
  store.dispatch(sessionStarted(EMILY));
  await renderWithProviders(
    <ChangeNameScreen
      navigation={navigation as never}
      route={{ key: 'ChangeName', name: 'ChangeName', params: undefined }}
    />,
    { store },
  );
  return store;
}

beforeEach(() => {
  jest.clearAllMocks();
  fetchMock.mockReset();
  globalThis.fetch = fetchMock as unknown as typeof fetch;
});

describe('ChangeNameScreen', () => {
  it('starts with the current name and refuses to save it unchanged', async () => {
    await renderScreen();
    expect(screen.getByTestId('change-name-first').props.value).toBe('Emily');

    await fireEvent.press(screen.getByTestId('change-name-submit'));

    expect(await screen.findByText('This is already your name')).toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('saves a new name, shows it in the app and goes back', async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse({ ...EMILY, firstName: 'Emma' }),
    );
    const store = await renderScreen();

    await fireEvent.changeText(screen.getByTestId('change-name-first'), 'Emma');
    await fireEvent.press(screen.getByTestId('change-name-submit'));

    await waitFor(() => expect(navigation.goBack).toHaveBeenCalled());
    expect(selectDisplayName(store.getState())).toBe('Emma Johnson');
  });
});
