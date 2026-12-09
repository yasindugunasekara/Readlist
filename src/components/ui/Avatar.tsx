import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../../theme';
import { AppText } from './AppText';

/** Square mint tile with the user's initials. */
export function Avatar({ name, size = 48 }: { name: string; size?: number }) {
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
          backgroundColor: colors.brand,
        },
      ]}
    >
      <AppText
        tone="onBrand"
        style={{ fontFamily: fonts.extrabold, fontSize: size * 0.38 }}
      >
        {initials}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  tile: { alignItems: 'center', justifyContent: 'center' },
});
