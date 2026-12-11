import React, { useId } from 'react';
import { StyleSheet } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { useTheme } from '../../theme';

interface Props {
  /** Defaults to the brand gradient (light gold -> deep gold). */
  from?: string;
  to?: string;
  /** Corner radius of the shape it fills. */
  radius?: number;
}

/**
 * Fills its parent with a diagonal linear gradient. Put it first inside a
 * View with `overflow: 'hidden'`; content placed after it sits on top.
 */
export function GradientFill({ from, to, radius = 0 }: Props) {
  const { colors } = useTheme();
  const id = `g${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <Svg
      width="100%"
      height="100%"
      style={StyleSheet.absoluteFill}
      pointerEvents="none"
    >
      <Defs>
        <LinearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor={from ?? colors.brand} />
          <Stop offset="1" stopColor={to ?? colors.brand2} />
        </LinearGradient>
      </Defs>
      <Rect
        width="100%"
        height="100%"
        rx={radius}
        ry={radius}
        fill={`url(#${id})`}
      />
    </Svg>
  );
}
