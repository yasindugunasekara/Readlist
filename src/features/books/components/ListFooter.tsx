import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { AppText, Button, Icon } from '../../../components/ui';
import { useTheme } from '../../../theme';

interface Props {
  loadingMore: boolean;
  reachedEnd: boolean;
  failed: boolean;
  onRetry: () => void;
}

/** Footer of the infinite list: "loading more", retry, or end of list. */
export function ListFooter({
  loadingMore,
  reachedEnd,
  failed,
  onRetry,
}: Props) {
  const { colors, spacing } = useTheme();

  if (loadingMore) {
    return (
      <View
        testID="loading-more"
        accessibilityRole="progressbar"
        accessibilityLabel="Loading more books"
        style={[styles.row, { padding: spacing.lg }]}
      >
        <ActivityIndicator color={colors.brandDark} />
        <AppText variant="meta" tone="muted">
          Loading more books…
        </AppText>
      </View>
    );
  }
  if (failed) {
    return (
      <View style={[styles.center, { padding: spacing.lg, gap: spacing.sm }]}>
        <AppText variant="small" tone="danger">
          Couldn't load more books.
        </AppText>
        <Button
          variant="ghost"
          title="Try again"
          icon="refresh-cw"
          onPress={onRetry}
        />
      </View>
    );
  }
  if (reachedEnd) {
    return (
      <View testID="list-end" style={[styles.row, { padding: spacing.lg }]}>
        <Icon name="check-circle" size={16} color={colors.brandDark} />
        <AppText variant="meta" tone="muted">
          You've reached the end
        </AppText>
      </View>
    );
  }
  return <View style={{ height: spacing.lg }} />;
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  center: { alignItems: 'center' },
});
