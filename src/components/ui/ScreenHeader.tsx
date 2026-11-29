import React, { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme';
import { AppText } from './AppText';

interface Props {
  eyebrow: string;
  title: ReactNode;
  subtitle?: string;
  right?: ReactNode;
}

/** Top-of-screen header: eyebrow, bold title and an optional right slot. */
export function ScreenHeader({ eyebrow, title, subtitle, right }: Props) {
  const { spacing } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View
      style={[
        styles.row,
        {
          paddingTop: insets.top + spacing.md,
          paddingHorizontal: spacing.md,
          paddingBottom: spacing.md,
          gap: spacing.md,
        },
      ]}
    >
      <View style={[styles.text, { gap: spacing.xs }]}>
        <AppText variant="eyebrow" tone="brandDark">
          {eyebrow}
        </AppText>
        <AppText variant="h1" accessibilityRole="header" numberOfLines={2}>
          {title}
        </AppText>
        {subtitle ? <AppText tone="muted">{subtitle}</AppText> : null}
      </View>
      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start' },
  text: { flex: 1 },
});
