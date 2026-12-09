import React from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { Icon } from '../../../components/ui';
import { useTheme } from '../../../theme';

interface Props {
  value: string;
  onChangeText: (text: string) => void;
}

export const SEARCH_MAX_LENGTH = 80;

/** iOS-style rounded search field with a clear button. */
export function SearchBar({ value, onChangeText }: Props) {
  const { colors, spacing, typography } = useTheme();
  return (
    <View
      style={[
        styles.bar,
        {
          backgroundColor: colors.soft,
          marginHorizontal: spacing.md,
          paddingHorizontal: spacing.sm + 2,
          gap: spacing.sm,
        },
      ]}
    >
      <Icon name="search" size={18} color={colors.muted} />
      <TextInput
        testID="book-search"
        accessibilityLabel="Search books"
        placeholder="Search titles or authors"
        placeholderTextColor={colors.muted}
        value={value}
        onChangeText={onChangeText}
        maxLength={SEARCH_MAX_LENGTH}
        returnKeyType="search"
        autoCorrect={false}
        autoCapitalize="none"
        clearButtonMode="never"
        style={[styles.input, typography.body, { color: colors.ink }]}
      />
      {value.length > 0 ? (
        <Pressable
          testID="book-search-clear"
          accessibilityRole="button"
          accessibilityLabel="Clear search"
          hitSlop={10}
          onPress={() => onChangeText('')}
        >
          <Icon name="x-circle" size={18} color={colors.muted} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    minHeight: 44,
  },
  input: { flex: 1, minHeight: 44, paddingVertical: 0 },
});
