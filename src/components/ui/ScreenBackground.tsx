import React, { PropsWithChildren } from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { useTheme } from '../../theme';

interface Props {
  style?: ViewStyle;
}

/**
 * Signature glow background: a mint glow top-left, a small mint glow on the
 * right edge and a deep-green glow bottom-right over the light background.
 * Dark mode keeps a plain background.
 */
export function ScreenBackground({
  children,
  style,
}: PropsWithChildren<Props>) {
  const { colors, dark } = useTheme();
  return (
    <View style={[styles.fill, { backgroundColor: colors.background }, style]}>
      {dark ? null : (
        <Svg style={StyleSheet.absoluteFill} pointerEvents="none">
          <Defs>
            <RadialGradient id="g1" cx="6%" cy="4%" r="60%">
              <Stop offset="0" stopColor={colors.glowA} stopOpacity={0.34} />
              <Stop offset="1" stopColor={colors.glowA} stopOpacity={0} />
            </RadialGradient>
            <RadialGradient id="g2" cx="98%" cy="34%" r="40%">
              <Stop offset="0" stopColor={colors.glowA} stopOpacity={0.14} />
              <Stop offset="1" stopColor={colors.glowA} stopOpacity={0} />
            </RadialGradient>
            <RadialGradient id="g3" cx="94%" cy="96%" r="60%">
              <Stop offset="0" stopColor={colors.glowB} stopOpacity={0.13} />
              <Stop offset="1" stopColor={colors.glowB} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#g1)" />
          <Rect width="100%" height="100%" fill="url(#g2)" />
          <Rect width="100%" height="100%" fill="url(#g3)" />
        </Svg>
      )}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
});
