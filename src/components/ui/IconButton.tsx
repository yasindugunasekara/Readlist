import React from 'react';
import { Pressable, StyleSheet, ViewStyle } from 'react-native';
import { useTheme } from '../../theme';
import { Icon, IconName } from './Icon';

interface Props {
  icon: IconName;
  onPress: () => void;
  accessibilityLabel: string;
  color?: string;
  selected?: boolean;
  style?: ViewStyle;
  testID?: string;
}

/** 48x48 square icon button with a soft shadow (e.g. the favourite heart). */
export function IconButton({
  icon,
  onPress,
  accessibilityLabel,
  color,
  selected,
  style,
  testID,
}: Props) {
  const { colors, touch, shadows } = useTheme();
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={selected === undefined ? undefined : { selected }}
      hitSlop={4}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        shadows.soft,
        {
          width: touch.minSize,
          height: touch.minSize,
          backgroundColor: pressed ? colors.soft : colors.card,
        },
        style,
      ]}
    >
      <Icon
        name={icon}
        size={21}
        filled={!!selected}
        color={color ?? colors.ink}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 24,
  },
});
