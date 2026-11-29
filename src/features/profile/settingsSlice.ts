import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { ThemeMode } from '../../theme';

export interface SettingsState {
  themeMode: ThemeMode;
}

export const initialSettingsState: SettingsState = { themeMode: 'system' };

const settingsSlice = createSlice({
  name: 'settings',
  initialState: initialSettingsState,
  reducers: {
    themeModeChanged(state, action: PayloadAction<ThemeMode>) {
      state.themeMode = action.payload;
    },
  },
});

export const { themeModeChanged } = settingsSlice.actions;
export default settingsSlice.reducer;

export const selectThemeMode = (s: { settings: SettingsState }) =>
  s.settings.themeMode;
