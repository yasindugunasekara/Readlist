import React, { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  AppText,
  FadeIn,
  Icon,
  IconButton,
  PressableScale,
} from '../../../components/ui';
import { BookCover } from '../../../components/ui/BookCover';
import { useTheme } from '../../../theme';

export interface BookCardData {
  workId: string;
  title: string;
  author: string;
  coverId: number | null;
  /** Small uppercase label, e.g. "FIRST PUBLISHED 1954". */
  label?: string | null;
  /** Meta line with an icon, e.g. "12 editions". */
  meta?: string | null;
  /** Saved with a favourite so its card can show the year offline. */
  year?: string | null;
}

interface Props {
  book: BookCardData;
  isFavourite: boolean;
  onPress: (workId: string) => void;
  onToggleFavourite: (book: BookCardData) => void;
  /** Position in the list, used to stagger the fade-in. */
  index?: number;
}

/**
 * List card: cover on the left, decision data on the right (label, title,
 * author, meta) and the heart button. The whole card opens Details.
 */
export const BookCard = memo(function BookCardView({
  book,
  isFavourite,
  onPress,
  onToggleFavourite,
  index = 0,
}: Props) {
  const { colors, spacing, shadows } = useTheme();
  return (
    <FadeIn index={index} style={styles.fill}>
      <PressableScale
        containerStyle={styles.fill}
        testID={`book-card-${book.workId}`}
        accessibilityRole="button"
        accessibilityLabel={`${book.title} by ${book.author}`}
        accessibilityHint="Opens book details"
        onPress={() => onPress(book.workId)}
        style={({ pressed }) => [
          styles.card,
          shadows.soft,
          {
            backgroundColor: pressed ? colors.surface : colors.card,
            borderColor: colors.line,
            padding: spacing.sm + 2,
            gap: spacing.md,
          },
        ]}
      >
        <BookCover coverId={book.coverId} width={76} size="M" />
        <View style={[styles.body, { gap: spacing.xs }]}>
          {book.label ? (
            <AppText variant="label" tone="muted" numberOfLines={1}>
              {book.label}
            </AppText>
          ) : null}
          <AppText variant="title" numberOfLines={2}>
            {book.title}
          </AppText>
          <AppText variant="small" tone="muted" numberOfLines={1}>
            {book.author}
          </AppText>
          {book.meta ? (
            <View style={styles.metaRow}>
              <Icon name="layers" size={14} color={colors.brandDark} />
              <AppText variant="meta" tone="ink2">
                {book.meta}
              </AppText>
            </View>
          ) : null}
        </View>
        <IconButton
          testID={`favourite-${book.workId}`}
          icon="heart"
          selected={isFavourite}
          color={isFavourite ? colors.danger : colors.ink}
          accessibilityLabel={
            isFavourite
              ? `Remove ${book.title} from favourites`
              : `Add ${book.title} to favourites`
          }
          onPress={() => onToggleFavourite(book)}
          style={isFavourite ? { backgroundColor: colors.dangerBg } : undefined}
        />
      </PressableScale>
    </FadeIn>
  );
});

const styles = StyleSheet.create({
  fill: { flex: 1 },
  card: {
    flexDirection: 'row',
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 18,
    alignItems: 'flex-start',
  },
  body: { flex: 1, paddingTop: 2 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 },
});
