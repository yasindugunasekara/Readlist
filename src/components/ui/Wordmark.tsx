import React from 'react';
import { StyleSheet, View } from 'react-native';
import { spacing, typography, useTheme } from '../../theme';
import { AppText } from './AppText';
import { GradientFill } from './GradientFill';
import { Icon } from './Icon';

/** App mark: a rounded gradient tile with a book icon + "readlist". */
export function Wordmark({ size = 'md' }: { size?: 'md' | 'lg' }) {
  const { colors, fonts, shadows } = useTheme();
  const tile = size === 'lg' ? 48 : 34;
  const corner = tile * 0.3;
  return (
    <View
      style={styles.row}
      accessibilityRole="header"
      accessibilityLabel="ReadList"
    >
      <View
        style={[
          styles.tile,
          shadows.brand,
          {
            width: tile,
            height: tile,
            borderRadius: corner,
            backgroundColor: colors.brand,
          },
        ]}
      >
        <GradientFill radius={corner} />
        <Icon name="book-open" size={tile * 0.5} color={colors.onBrand} />
      </View>
      <AppText
        style={[
          { fontFamily: fonts.extrabold },
          size === 'lg' ? styles.wordLg : styles.wordMd,
        ]}
      >
        readlist
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm + spacing.xs },
  tile: { alignItems: 'center', justifyContent: 'center' },
  wordMd: { fontSize: typography.h2.fontSize, letterSpacing: -0.7 },
  wordLg: { fontSize: typography.h1.fontSize, letterSpacing: -0.9 },
});
