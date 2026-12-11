import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { ThemeMode } from '../../theme';
import type { ChangeNameForm } from '../auth/validation';

/** A name the user chose on this device. */
export type SavedName = ChangeNameForm;

export interface SettingsState {
  themeMode: ThemeMode;
  /** Eye protection mode (pure black, softer colours). */
  eyeComfort: boolean;
  /**
   * Names the user changed on this device, keyed by user id. DummyJSON does
   * not save profile edits, so without this the old name would come back on
   * the next launch. A name is not sensitive, so it can be persisted.
   */
  savedNames: Record<string, SavedName>;
}

export const initialSettingsState: SettingsState = {
  themeMode: 'system',
  eyeComfort: false,
  savedNames: {},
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
    nameSaved(state, action: PayloadAction<SavedName & { userId: number }>) {
      const { userId, firstName, lastName } = action.payload;
      // Settings saved by an older version of the app have no savedNames.
      state.savedNames = state.savedNames ?? {};
      state.savedNames[String(userId)] = { firstName, lastName };
    },
  },
});

export const { themeModeChanged, eyeComfortChanged, nameSaved } =
  settingsSlice.actions;
export default settingsSlice.reducer;

export const selectThemeMode = (s: { settings: SettingsState }) =>
  s.settings.themeMode;
/** Settings saved by an older version of the app have no eyeComfort. */
export const selectEyeComfort = (s: { settings: SettingsState }) =>
  s.settings.eyeComfort ?? false;
export const selectSavedNames = (s: { settings: SettingsState }) =>
  s.settings.savedNames;
