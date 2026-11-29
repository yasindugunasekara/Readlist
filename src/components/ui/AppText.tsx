import React from 'react';
import { Text, TextProps } from 'react-native';
import { MAX_FONT_SCALE, typography, useTheme } from '../../theme';

type Variant = keyof typeof typography;
type Tone =
  | 'ink'
  | 'ink2'
  | 'muted'
  | 'brandDark'
  | 'danger'
  | 'onBrand'
  | 'onInverse';

interface Props extends TextProps {
  variant?: Variant;
  tone?: Tone;
}

/** Text with theme typography and capped font scaling. */
export function AppText({
  variant = 'body',
  tone = 'ink',
  style,
  ...rest
}: Props) {
  const { colors } = useTheme();
  return (
    <Text
      maxFontSizeMultiplier={MAX_FONT_SCALE}
      style={[typography[variant], { color: colors[tone] }, style]}
      {...rest}
    />
  );
}
