import React from 'react';
import Feather from 'react-native-vector-icons/Feather';
import Svg, { Path } from 'react-native-svg';
import { useTheme } from '../../theme';

export type IconName = React.ComponentProps<typeof Feather>['name'];

/**
 * Feather is an outline-only set. For the few glyphs that need a solid
 * "active" look (a saved favourite) we draw Feather's own SVG path with a
 * fill, so every icon in the app is still a Feather icon.
 */
const SOLID_PATHS: Partial<Record<IconName, string>> = {
  heart:
    'M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z',
  bookmark: 'M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z',
};

interface Props {
  name: IconName;
  size?: number;
  color?: string;
  /** Solid glyph for the active state, where Feather's path allows it. */
  filled?: boolean;
  testID?: string;
}

/** The only icon component in the app: Feather icons, ink by default. */
export function Icon({
  name,
  size = 20,
  color,
  filled = false,
  testID,
}: Props) {
  const { colors } = useTheme();
  const tint = color ?? colors.ink;
  const solid = filled ? SOLID_PATHS[name] : undefined;

  if (solid) {
    return (
      <Svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        testID={testID ?? `icon-${name}-filled`}
      >
        <Path
          d={solid}
          fill={tint}
          stroke={tint}
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
    );
  }

  return <Feather name={name} size={size} color={tint} testID={testID} />;
}
