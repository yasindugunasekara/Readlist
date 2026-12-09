import React, { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { useTheme } from '../../theme';
import { coverUrl } from '../../utils/formatters';
import { Icon } from './Icon';

interface Props {
  coverId: number | null;
  width: number;
  size?: 'S' | 'M' | 'L';
}

/** Square-cornered 2:3 book cover with a calm placeholder when missing. */
export function BookCover({ coverId, width, size = 'M' }: Props) {
  const { colors } = useTheme();
  const [failed, setFailed] = useState(false);
  const uri = coverUrl(coverId, size);
  const height = Math.round(width * 1.5);

  if (!uri || failed) {
    return (
      <View
        accessibilityLabel="No cover available"
        style={[
          styles.placeholder,
          {
            width,
            height,
            backgroundColor: colors.soft,
            borderColor: colors.line,
          },
        ]}
      >
        <Icon
          name="book"
          size={Math.round(width / 3)}
          color={colors.brandDark}
        />
      </View>
    );
  }

  return (
    <Image
      source={{ uri }}
      accessibilityIgnoresInvertColors
      onError={() => setFailed(true)}
      style={[
        styles.image,
        { width, height, backgroundColor: colors.skeleton },
      ]}
      resizeMode="cover"
    />
  );
}

const styles = StyleSheet.create({
  placeholder: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 8,
  },
  image: { borderRadius: 8 },
});
