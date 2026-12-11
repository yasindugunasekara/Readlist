import { createAsyncThunk } from '@reduxjs/toolkit';
import { authApi } from '../auth/authApi';
import { profileUpdated, type AuthState } from '../auth/authSlice';
import { UPDATE_FAILED } from '../auth/authThunks';
import type { ChangeNameForm } from '../auth/validation';
import { nameSaved } from './settingsSlice';

type ThunkConfig = { state: { auth: AuthState }; rejectValue: string };

/**
 * Sends the new name to DummyJSON, then shows it in the app. DummyJSON does
 * not really save it, so the name is also kept on this device (settings
 * slice, persisted) and applied over the server profile by
 * selectDisplayUser.
 */
export const changeName = createAsyncThunk<void, ChangeNameForm, ThunkConfig>(
  'profile/changeName',
  async ({ firstName, lastName }, { dispatch, getState, rejectWithValue }) => {
    const user = getState().auth.user;
    if (!user) {
      return rejectWithValue(UPDATE_FAILED);
    }
    const request = dispatch(
      authApi.endpoints.updateUser.initiate({
        id: user.id,
        firstName,
        lastName,
      }),
    );
    try {
      await request.unwrap();
    } catch {
      return rejectWithValue(UPDATE_FAILED);
    } finally {
      request.reset();
    }
    dispatch(profileUpdated({ firstName, lastName }));
    dispatch(nameSaved({ userId: user.id, firstName, lastName }));
  },
);
