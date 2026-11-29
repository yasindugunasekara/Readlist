import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../../theme';
import { AppText } from './AppText';
import { Icon } from './Icon';

/** App mark: a mint square tile with a book icon + lowercase "readlist". */
export function Wordmark({ size = 'md' }: { size?: 'md' | 'lg' }) {
  const { colors, fonts } = useTheme();
  const tile = size === 'lg' ? 44 : 32;
  return (
    <View
      style={styles.row}
      accessibilityRole="header"
      accessibilityLabel="ReadList"
    >
      <View
        style={[
          styles.tile,
          { width: tile, height: tile, backgroundColor: colors.brand },
        ]}
      >
        <Icon name="book-open" size={tile * 0.55} color={colors.onBrand} />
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
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  tile: { alignItems: 'center', justifyContent: 'center' },
  wordMd: { fontSize: 20, letterSpacing: -0.6 },
  wordLg: { fontSize: 28, letterSpacing: -0.6 },
});
