import React, { PropsWithChildren } from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { useTheme } from '../../theme';

interface Props {
  style?: ViewStyle;
}

/**
 * Signature glow background: a gold glow top-left, a small one on the
 * right edge and a deep-gold glow bottom-right. Dark mode uses the same glows,
 * dimmer, over warm onyx. Eye protection mode draws no glows: plain black.
 */
export function ScreenBackground({
  children,
  style,
}: PropsWithChildren<Props>) {
  const { colors, dark, eyeComfort } = useTheme();
  const k = dark ? 0.55 : 1;
  return (
    <View style={[styles.fill, { backgroundColor: colors.background }, style]}>
      {eyeComfort ? null : (
        <Svg
          width="100%"
          height="100%"
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        >
          <Defs>
            <RadialGradient id="g1" cx="6%" cy="4%" r="60%">
              <Stop offset="0" stopColor={colors.glowA} stopOpacity={0.3 * k} />
              <Stop offset="1" stopColor={colors.glowA} stopOpacity={0} />
            </RadialGradient>
            <RadialGradient id="g2" cx="98%" cy="34%" r="40%">
              <Stop
                offset="0"
                stopColor={colors.glowA}
                stopOpacity={0.12 * k}
              />
              <Stop offset="1" stopColor={colors.glowA} stopOpacity={0} />
            </RadialGradient>
            <RadialGradient id="g3" cx="94%" cy="96%" r="60%">
              <Stop
                offset="0"
                stopColor={colors.glowB}
                stopOpacity={0.16 * k}
              />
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
