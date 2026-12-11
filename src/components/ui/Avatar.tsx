import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../../theme';
import { AppText } from './AppText';
import { GradientFill } from './GradientFill';

interface Props {
  name: string;
  size?: number;
  /** Adds a white ring, for avatars placed on a gradient. */
  ring?: boolean;
}

/** Round brand-gradient avatar with the user's initials. */
export function Avatar({ name, size = 48, ring = false }: Props) {
  const { colors, fonts } = useTheme();
  const initials =
    name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map(p => p[0]?.toUpperCase())
      .join('') || '?';
  return (
    <View
      accessibilityLabel={`${name} avatar`}
      style={[
        styles.tile,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
        },
        ring ? [styles.ring, { borderColor: colors.onBrandLine }] : null,
      ]}
    >
      <GradientFill radius={size / 2} />
      <AppText
        tone="onBrand"
        style={{ fontFamily: fonts.bold, fontSize: size * 0.36 }}
      >
        {initials}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  tile: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  ring: { borderWidth: 3 },
});
