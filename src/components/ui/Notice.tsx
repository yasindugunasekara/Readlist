import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../../theme';
import { AppText } from './AppText';
import { Icon, IconName } from './Icon';

type Tone = 'info' | 'danger' | 'warn' | 'success';

interface Props {
  tone?: Tone;
  message: string;
  testID?: string;
}

/** Inline banner for form errors and hints. Icon + text, never colour alone. */
export function Notice({ tone = 'info', message, testID }: Props) {
  const { colors, spacing } = useTheme();
  const map: Record<Tone, { fg: string; bg: string; icon: IconName }> = {
    info: { fg: colors.info, bg: colors.infoBg, icon: 'info' },
    danger: { fg: colors.danger, bg: colors.dangerBg, icon: 'alert-triangle' },
    warn: { fg: colors.warn, bg: colors.warnBg, icon: 'clock' },
    success: { fg: colors.success, bg: colors.successBg, icon: 'check-circle' },
  };
  const t = map[tone];
  return (
    <View
      testID={testID}
      accessibilityRole={tone === 'danger' ? 'alert' : undefined}
      accessibilityLiveRegion="polite"
      style={[
        styles.box,
        { backgroundColor: t.bg, borderColor: t.fg, padding: spacing.md },
      ]}
    >
      <Icon name={t.icon} size={18} color={t.fg} />
      <AppText variant="small" style={[styles.text, { color: t.fg }]}>
        {message}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    borderRadius: 14,
  },
  text: { flex: 1 },
});
