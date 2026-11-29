import React, {
  createContext,
  PropsWithChildren,
  useContext,
  useMemo,
} from 'react';
import { useColorScheme } from 'react-native';
import { ColorTokens, darkColors, lightColors } from './colors';
import { breakpoints, layout, radius, spacing, touch } from './spacing';
import { fonts, typography } from './typography';
import { shadows } from './shadows';

export type ThemeMode = 'system' | 'light' | 'dark';

export interface Theme {
  dark: boolean;
  colors: ColorTokens;
  spacing: typeof spacing;
  radius: typeof radius;
  touch: typeof touch;
  breakpoints: typeof breakpoints;
  layout: typeof layout;
  fonts: typeof fonts;
  typography: typeof typography;
  shadows: typeof shadows;
}

export function buildTheme(dark: boolean): Theme {
  return {
    dark,
    colors: dark ? darkColors : lightColors,
    spacing,
    radius,
    touch,
    breakpoints,
    layout,
    fonts,
    typography,
    shadows,
  };
}

/** Resolves the effective light/dark choice from the saved mode. */
export function resolveDark(
  mode: ThemeMode,
  systemScheme: string | null | undefined,
): boolean {
  if (mode === 'system') {
    return systemScheme === 'dark';
  }
  return mode === 'dark';
}

const ThemeContext = createContext<Theme>(buildTheme(false));

interface Props {
  mode: ThemeMode;
}

export function ThemeProvider({ mode, children }: PropsWithChildren<Props>) {
  const systemScheme = useColorScheme();
  const dark = resolveDark(mode, systemScheme);
  const theme = useMemo(() => buildTheme(dark), [dark]);
  return (
    <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>
  );
}

export function useTheme(): Theme {
  return useContext(ThemeContext);
}
