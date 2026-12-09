import {
  DarkTheme,
  DefaultTheme,
  Theme as NavTheme,
} from '@react-navigation/native';
import type { Theme } from '../theme';

/** Maps our design tokens onto React Navigation's theme. */
export function toNavigationTheme(theme: Theme): NavTheme {
  const base = theme.dark ? DarkTheme : DefaultTheme;
  return {
    ...base,
    colors: {
      ...base.colors,
      primary: theme.colors.brandDark,
      background: theme.colors.background,
      card: theme.colors.card,
      text: theme.colors.ink,
      border: theme.colors.line,
      notification: theme.colors.brand,
    },
    fonts: {
      regular: { fontFamily: theme.fonts.regular, fontWeight: '400' },
      medium: { fontFamily: theme.fonts.medium, fontWeight: '500' },
      bold: { fontFamily: theme.fonts.bold, fontWeight: '700' },
      heavy: { fontFamily: theme.fonts.extrabold, fontWeight: '800' },
    },
  };
}

/** Shared native-stack look: flat header, gold back arrow, iOS-style slide. */
export function stackScreenOptions(theme: Theme) {
  return {
    animation: 'slide_from_right' as const,
    gestureEnabled: true,
    headerShadowVisible: false,
    headerStyle: { backgroundColor: theme.colors.background },
    headerTintColor: theme.colors.brandDark,
    headerTitleStyle: { fontFamily: theme.fonts.bold, fontSize: 17 },
    headerBackButtonDisplayMode: 'minimal' as const,
    contentStyle: { backgroundColor: theme.colors.background },
  };
}
