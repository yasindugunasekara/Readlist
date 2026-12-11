import { buildTheme } from '../../../theme';
import settingsReducer, {
  eyeComfortChanged,
  initialSettingsState,
  selectEyeComfort,
} from '../settingsSlice';

describe('eye protection mode', () => {
  it('is off by default and can be switched on and off', () => {
    let state = settingsReducer(undefined, { type: 'init' });
    expect(selectEyeComfort({ settings: state })).toBe(false);
    state = settingsReducer(state, eyeComfortChanged(true));
    expect(selectEyeComfort({ settings: state })).toBe(true);
    state = settingsReducer(state, eyeComfortChanged(false));
    expect(selectEyeComfort({ settings: state })).toBe(false);
  });

  it('reads settings saved before the mode existed as off', () => {
    const old = { ...initialSettingsState } as Partial<
      typeof initialSettingsState
    >;
    delete old.eyeComfort;
    expect(
      selectEyeComfort({ settings: old as typeof initialSettingsState }),
    ).toBe(false);
  });

  it('uses a pure black background and softer text, even over light mode', () => {
    const theme = buildTheme(false, true);
    expect(theme.dark).toBe(true);
    expect(theme.eyeComfort).toBe(true);
    expect(theme.colors.background).toBe('#000000');
    // Softer than the normal dark theme's near-white text.
    expect(theme.colors.ink).not.toBe(buildTheme(true).colors.ink);
  });
});
