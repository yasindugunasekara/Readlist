import React, { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  TextInput,
  TextInputProps,
  View,
} from 'react-native';
import { MAX_FONT_SCALE, useTheme } from '../../theme';
import { AppText } from './AppText';
import { Icon, IconName } from './Icon';

interface Props extends Omit<TextInputProps, 'style'> {
  label: string;
  error?: string;
  icon?: IconName;
  /** Shows an eye toggle and hides the value by default. */
  secret?: boolean;
}

/**
 * Filled, rounded input: a sentence-case label above, a tinted field that
 * shows a gold ring when focused, and an inline error below.
 */
export function TextField({
  label,
  error,
  icon,
  secret = false,
  testID,
  onFocus,
  onBlur,
  ...inputProps
}: Props) {
  const { colors, touch, spacing, typography, radius } = useTheme();
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(secret);

  const borderColor = error
    ? colors.danger
    : focused
    ? colors.brandDark
    : 'transparent';

  return (
    <View style={{ gap: spacing.xs }}>
      <AppText variant="meta" tone="ink2">
        {label}
      </AppText>
      <View
        style={[
          styles.box,
          {
            minHeight: touch.inputHeight,
            borderColor,
            borderRadius: radius.md,
            backgroundColor: focused ? colors.card : colors.field,
          },
        ]}
      >
        {icon ? (
          <View style={{ paddingLeft: spacing.md }}>
            <Icon
              name={icon}
              size={18}
              color={focused ? colors.brandDark : colors.muted}
            />
          </View>
        ) : null}
        <TextInput
          {...inputProps}
          testID={testID}
          accessibilityLabel={label}
          placeholderTextColor={colors.muted}
          maxFontSizeMultiplier={MAX_FONT_SCALE}
          secureTextEntry={hidden}
          autoCorrect={secret ? false : inputProps.autoCorrect}
          autoCapitalize={secret ? 'none' : inputProps.autoCapitalize}
          onFocus={e => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={e => {
            setFocused(false);
            onBlur?.(e);
          }}
          style={[
            styles.input,
            typography.body,
            { color: colors.ink, paddingHorizontal: spacing.md },
          ]}
        />
        {secret ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={hidden ? 'Show password' : 'Hide password'}
            onPress={() => setHidden(h => !h)}
            style={[
              styles.eye,
              { width: touch.minSize, height: touch.minSize },
            ]}
          >
            <Icon
              name={hidden ? 'eye' : 'eye-off'}
              size={18}
              color={colors.muted}
            />
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <View style={styles.errorRow} accessibilityLiveRegion="polite">
          <Icon name="alert-circle" size={14} color={colors.danger} />
          <AppText variant="small" tone="danger" style={styles.errorText}>
            {error}
          </AppText>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
  },
  input: {
    flex: 1,
    minHeight: 48,
  },
  eye: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  errorText: {
    flex: 1,
  },
});
