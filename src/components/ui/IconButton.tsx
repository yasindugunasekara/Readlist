import React from 'react';
import { Animated, StyleSheet, ViewStyle } from 'react-native';
import { useTheme } from '../../theme';
import { Icon, IconName } from './Icon';
import { PressableScale, usePop } from './motion';

interface Props {
  icon: IconName;
  onPress: () => void;
  accessibilityLabel: string;
  color?: string;
  selected?: boolean;
  style?: ViewStyle;
  testID?: string;
}

/**
 * 48x48 round icon button with a soft shadow (e.g. the favourite heart).
 * It springs down when pressed and the icon pops when it becomes selected.
 */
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
  const pop = usePop(!!selected);
  return (
    <PressableScale
      testID={testID}
      pressedScale={0.88}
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
      <Animated.View style={{ transform: [{ scale: pop }] }}>
        <Icon
          name={icon}
          size={21}
          filled={!!selected}
          color={color ?? colors.ink}
        />
      </Animated.View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 24,
  },
});
