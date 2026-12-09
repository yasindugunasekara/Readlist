import React from 'react';
import { ActivityIndicator, StyleSheet, View, ViewStyle } from 'react-native';
import { useTheme } from '../../theme';
import { AppText } from './AppText';
import { Icon, IconName } from './Icon';
import { PressableScale } from './motion';

type Variant = 'primary' | 'dark' | 'ghost';

interface Props {
  title: string;
  onPress: () => void;
  variant?: Variant;
  icon?: IconName | null;
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
  testID?: string;
  accessibilityHint?: string;
}

/**
 * Square button. `primary` = mint fill with ink text and a trailing arrow,
 * `dark` = ink fill, `ghost` = transparent with a 1px border.
 */
export function Button({
  title,
  onPress,
  variant = 'primary',
  icon = variant === 'primary' ? 'arrow-right' : null,
  loading = false,
  disabled = false,
  style,
  testID,
  accessibilityHint,
}: Props) {
  const { colors, touch, spacing } = useTheme();
  const inactive = disabled || loading;

  const palette = {
    primary: {
      bg: colors.brand,
      pressed: colors.brandPressed,
      fg: 'onBrand' as const,
      border: colors.brand,
    },
    dark: {
      bg: colors.inverse,
      pressed: colors.ink2,
      fg: 'onInverse' as const,
      border: colors.inverse,
    },
    ghost: {
      bg: 'transparent',
      pressed: colors.surface,
      fg: 'ink' as const,
      border: colors.line,
    },
  }[variant];

  const fgColor = colors[palette.fg];

  return (
    <PressableScale
      testID={testID}
      pressedScale={0.98}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: inactive, busy: loading }}
      disabled={inactive}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        {
          minHeight: touch.buttonHeight,
          paddingHorizontal: spacing.lg,
          backgroundColor: pressed ? palette.pressed : palette.bg,
          borderColor: palette.border,
          opacity: inactive ? 0.55 : 1,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={fgColor} />
      ) : (
        <View style={styles.row}>
          <AppText variant="button" tone={palette.fg}>
            {title}
          </AppText>
          {icon ? <Icon name={icon} size={18} color={fgColor} /> : null}
        </View>
      )}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  base: {
    borderWidth: 1,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
});
