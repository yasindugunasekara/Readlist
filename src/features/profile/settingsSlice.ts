import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { ThemeMode } from '../../theme';

export interface SettingsState {
  themeMode: ThemeMode;
  /** Eye protection mode (pure black, softer colours). */
  eyeComfort: boolean;
}

export const initialSettingsState: SettingsState = {
  themeMode: 'system',
  eyeComfort: false,
};

const settingsSlice = createSlice({
  name: 'settings',
  initialState: initialSettingsState,
  reducers: {
    themeModeChanged(state, action: PayloadAction<ThemeMode>) {
      state.themeMode = action.payload;
    },
    eyeComfortChanged(state, action: PayloadAction<boolean>) {
      state.eyeComfort = action.payload;
    },
  },
});

export const { themeModeChanged, eyeComfortChanged } = settingsSlice.actions;
export default settingsSlice.reducer;

export const selectThemeMode = (s: { settings: SettingsState }) =>
  s.settings.themeMode;
/** Settings saved by an older version of the app have no eyeComfort. */
export const selectEyeComfort = (s: { settings: SettingsState }) =>
  s.settings.eyeComfort ?? false;
