import React from 'react';
import { ActivityIndicator, StyleSheet, View, ViewStyle } from 'react-native';
import { useTheme } from '../../theme';
import { AppText } from './AppText';
import { GradientFill } from './GradientFill';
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
 * Pill button.
 * - `primary`: gold gradient, dark ink text, a gold glow underneath and
 *   the trailing icon in a small translucent circle.
 * - `dark`: solid ink fill (e.g. Sign out).
 * - `ghost`: tonal, a soft brand tint with brand text and no border.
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
  const { colors, touch, spacing, radius, shadows } = useTheme();
  const inactive = disabled || loading;

  const palette = {
    primary: { bg: 'transparent', fg: 'onBrand' as const },
    dark: { bg: colors.inverse, fg: 'onInverse' as const },
    ghost: { bg: colors.soft, fg: 'brandDark' as const },
  }[variant];
  const fgColor = colors[palette.fg];

  return (
    <PressableScale
      testID={testID}
      pressedScale={0.97}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: inactive, busy: loading }}
      disabled={inactive}
      onPress={onPress}
      containerStyle={[
        variant === 'primary' && !inactive
          ? [shadows.brand, { backgroundColor: colors.brand }]
          : null,
        { borderRadius: radius.pill },
      ]}
      style={({ pressed }) => [
        styles.base,
        {
          minHeight: touch.buttonHeight,
          paddingHorizontal: spacing.lg,
          borderRadius: radius.pill,
          backgroundColor: palette.bg,
          opacity: inactive ? 0.6 : pressed ? 0.92 : 1,
        },
        style,
      ]}
    >
      {variant === 'primary' ? <GradientFill radius={radius.pill} /> : null}
      {loading ? (
        <ActivityIndicator color={fgColor} />
      ) : (
        <View style={styles.row}>
          <AppText variant="button" tone={palette.fg}>
            {title}
          </AppText>
          {icon ? (
            <View
              style={[
                styles.iconBubble,
                variant === 'primary'
                  ? { backgroundColor: colors.onBrandGlass }
                  : null,
              ]}
            >
              <Icon name={icon} size={16} color={fgColor} />
            </View>
          ) : null}
        </View>
      )}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconBubble: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
