import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../../theme';
import { AppText } from './AppText';
import { Icon } from './Icon';
import { PressableScale } from './motion';

interface Props {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  testID?: string;
}

/**
 * Square chip. Selected = ink fill with a check icon (state is shown by the
 * icon as well as colour). Without onPress it renders as a static tag.
 */
export function Chip({ label, selected = false, onPress, testID }: Props) {
  const { colors, spacing, touch } = useTheme();

  const content = (
    <View style={styles.row}>
      {selected ? (
        <Icon name="check" size={14} color={colors.onInverse} />
      ) : null}
      <AppText variant="meta" tone={selected ? 'onInverse' : 'brandDark'}>
        {label}
      </AppText>
    </View>
  );

  const boxStyle = {
    backgroundColor: selected ? colors.inverse : colors.soft,
    borderColor: selected ? colors.inverse : colors.line,
    paddingHorizontal: spacing.md,
  };

  if (!onPress) {
    return <View style={[styles.base, styles.tag, boxStyle]}>{content}</View>;
  }

  return (
    <PressableScale
      testID={testID}
      pressedScale={0.94}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        boxStyle,
        { minHeight: touch.minSize - 8, opacity: pressed ? 0.85 : 1 },
      ]}
      hitSlop={{ top: 4, bottom: 4 }}
    >
      {content}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  base: {
    borderWidth: 1,
    borderRadius: 999,
    justifyContent: 'center',
  },
  tag: {
    minHeight: 30,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
});
