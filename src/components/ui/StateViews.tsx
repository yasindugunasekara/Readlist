import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useTheme } from '../../theme';
import { AppText } from './AppText';
import { Button } from './Button';
import { Icon, IconName } from './Icon';

/** Grey placeholder blocks shown while the first page loads. */
export function SkeletonList({ count = 4 }: { count?: number }) {
  const { colors, spacing } = useTheme();
  return (
    <View
      testID="skeleton-list"
      accessibilityLabel="Loading books"
      accessibilityRole="progressbar"
      style={{ padding: spacing.md, gap: spacing.md }}
    >
      {Array.from({ length: count }).map((_, i) => (
        <View
          key={i}
          style={[
            styles.skeletonRow,
            {
              backgroundColor: colors.card,
              borderColor: colors.line,
              padding: spacing.sm,
              gap: spacing.md,
            },
          ]}
        >
          <View
            style={[styles.skeletonCover, { backgroundColor: colors.skeleton }]}
          />
          <View
            style={[styles.flex, { gap: spacing.sm, paddingTop: spacing.xs }]}
          >
            <View
              style={[
                styles.line,
                styles.w35,
                { backgroundColor: colors.skeleton },
              ]}
            />
            <View
              style={[
                styles.line,
                styles.w85,
                { backgroundColor: colors.skeleton },
              ]}
            />
            <View
              style={[
                styles.line,
                styles.w55,
                { backgroundColor: colors.skeleton },
              ]}
            />
          </View>
        </View>
      ))}
    </View>
  );
}

export function LoadingView({ label = 'Loading…' }: { label?: string }) {
  const { colors, spacing } = useTheme();
  return (
    <View
      style={[styles.center, { gap: spacing.md }]}
      accessibilityRole="progressbar"
    >
      <ActivityIndicator color={colors.brandDark} size="large" />
      <AppText tone="muted">{label}</AppText>
    </View>
  );
}

interface MessageProps {
  icon: IconName;
  title: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
  testID?: string;
}

function MessageView({
  icon,
  title,
  message,
  actionLabel,
  onAction,
  testID,
}: MessageProps) {
  const { colors, spacing } = useTheme();
  return (
    <View
      testID={testID}
      style={[styles.center, { padding: spacing.xl, gap: spacing.md }]}
    >
      <View
        style={[
          styles.iconTile,
          { backgroundColor: colors.soft, borderColor: colors.line },
        ]}
      >
        <Icon name={icon} size={26} color={colors.brandDark} />
      </View>
      <AppText variant="h2" style={styles.centerText}>
        {title}
      </AppText>
      {message ? (
        <AppText tone="muted" style={styles.centerText}>
          {message}
        </AppText>
      ) : null}
      {actionLabel && onAction ? (
        <Button
          title={actionLabel}
          onPress={onAction}
          style={{ marginTop: spacing.sm }}
        />
      ) : null}
    </View>
  );
}

export function ErrorView({
  message = 'Check your connection and try again.',
  onRetry,
}: {
  message?: string;
  onRetry: () => void;
}) {
  return (
    <MessageView
      testID="error-view"
      icon="wifi-off"
      title="Something went wrong"
      message={message}
      actionLabel="Try again"
      onAction={onRetry}
    />
  );
}

export function EmptyState(props: Omit<MessageProps, 'testID'>) {
  return <MessageView testID="empty-state" {...props} />;
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerText: {
    textAlign: 'center',
  },
  iconTile: {
    width: 64,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 18,
  },
  skeletonRow: {
    flexDirection: 'row',
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 18,
  },
  skeletonCover: {
    width: 72,
    height: 108,
    borderRadius: 8,
  },
  flex: { flex: 1 },
  w35: { width: '35%' },
  w85: { width: '85%', height: 16 },
  w55: { width: '55%' },
  line: {
    height: 12,
    borderRadius: 6,
  },
});
