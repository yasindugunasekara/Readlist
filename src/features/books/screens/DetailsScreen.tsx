import React from 'react';
import {
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import { useRoute } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  AppText,
  BookCover,
  Button,
  Chip,
  ErrorView,
  Icon,
  IconButton,
  LoadingView,
  ScreenBackground,
} from '../../../components/ui';
import type { BookDetailsRoute } from '../../../navigation/types';
import { useTheme } from '../../../theme';
import { useFavourites } from '../../favourites/useFavouriteToggle';
import { useGetAuthorNameQuery, useGetBookQuery } from '../booksApi';

/**
 * Receives only `workId` from the route and loads its own data from
 * Open Library. The favourite toggle lives in the header row and in the
 * fixed bottom bar so it is always one tap away.
 */
export function DetailsScreen() {
  const { params } = useRoute<BookDetailsRoute>();
  const { colors, spacing, layout } = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { isFavourite, toggle } = useFavourites();

  const {
    data: book,
    isLoading,
    isError,
    refetch,
  } = useGetBookQuery(params.workId);
  const authorId = book?.authorIds[0];
  const { data: authorName } = useGetAuthorNameQuery(authorId ?? '', {
    skip: !authorId,
  });

  if (isLoading) {
    return (
      <ScreenBackground>
        <LoadingView label="Loading book…" />
      </ScreenBackground>
    );
  }
  if (isError || !book) {
    return (
      <ScreenBackground>
        <ErrorView message="We couldn't load this book." onRetry={refetch} />
      </ScreenBackground>
    );
  }

  const saved = isFavourite(book.workId);
  const author =
    authorName ?? (authorId ? 'Loading author…' : 'Unknown author');
  const onToggle = () =>
    toggle({
      workId: book.workId,
      title: book.title,
      author: authorName ?? 'Unknown author',
      coverId: book.coverId,
      year: book.firstPublished,
    });
  const coverWidth = Math.min(160, Math.round(width * 0.36));
  const paragraphs = (book.description ?? '')
    .split(/\n{2,}/)
    .map(p => p.trim())
    .filter(Boolean);
  const storyGroups = (
    [
      { label: 'Characters', icon: 'users', items: book.story.people },
      { label: 'Places', icon: 'map-pin', items: book.story.places },
      { label: 'Time', icon: 'clock', items: book.story.times },
    ] as const
  ).filter(g => g.items.length > 0);

  return (
    <ScreenBackground>
      <ScrollView
        showsVerticalScrollIndicator={false}
        testID="details-scroll"
        contentContainerStyle={[
          styles.content,
          {
            padding: spacing.md,
            gap: spacing.lg,
            maxWidth: layout.maxContentWidth,
          },
        ]}
      >
        <View style={[styles.hero, { gap: spacing.md }]}>
          <BookCover coverId={book.coverId} width={coverWidth} size="L" />
          <View style={[styles.heroText, { gap: spacing.sm }]}>
            {book.firstPublished ? (
              <AppText variant="label" tone="muted">
                {`First published ${book.firstPublished}`}
              </AppText>
            ) : null}
            <AppText
              variant="h2"
              accessibilityRole="header"
              testID="details-title"
            >
              {book.title}
            </AppText>
            <View style={styles.inline}>
              <Icon name="feather" size={14} color={colors.brandDark} />
              <AppText variant="bodyStrong" tone="ink2" style={styles.flex}>
                {author}
              </AppText>
            </View>
            <IconButton
              testID="details-favourite-icon"
              icon="heart"
              selected={saved}
              color={saved ? colors.danger : colors.ink}
              accessibilityLabel={
                saved ? 'Remove from favourites' : 'Add to favourites'
              }
              onPress={onToggle}
              style={saved ? { backgroundColor: colors.dangerBg } : undefined}
            />
          </View>
        </View>

        <View style={{ gap: spacing.sm }}>
          <AppText variant="eyebrow" tone="brandDark">
            About this book
          </AppText>
          {paragraphs.length > 0 ? (
            paragraphs.map((p, i) => (
              <AppText key={i} tone="ink2">
                {p}
              </AppText>
            ))
          ) : book.excerpt ? (
            <View
              style={[
                styles.quote,
                { borderLeftColor: colors.brand, paddingLeft: spacing.md },
              ]}
            >
              <AppText tone="ink2" style={styles.italic}>
                “{book.excerpt}”
              </AppText>
            </View>
          ) : (
            <AppText tone="muted">
              No description is available for this book yet.
            </AppText>
          )}
        </View>

        {storyGroups.length > 0 ? (
          <View style={{ gap: spacing.md }}>
            <AppText variant="eyebrow" tone="brandDark">
              Story
            </AppText>
            {storyGroups.map(group => (
              <View key={group.label} style={{ gap: spacing.sm }}>
                <View style={styles.inline}>
                  <Icon name={group.icon} size={15} color={colors.muted} />
                  <AppText variant="meta" tone="ink2">
                    {group.label}
                  </AppText>
                </View>
                <View style={[styles.wrap, { gap: spacing.sm }]}>
                  {group.items.map(item => (
                    <Chip key={item} label={item} />
                  ))}
                </View>
              </View>
            ))}
          </View>
        ) : null}

        {book.subjects.length > 0 ? (
          <View style={{ gap: spacing.sm }}>
            <AppText variant="eyebrow" tone="brandDark">
              Subjects
            </AppText>
            <View style={[styles.wrap, { gap: spacing.sm }]}>
              {book.subjects.map(s => (
                <Chip key={s} label={s} />
              ))}
            </View>
          </View>
        ) : null}
        <View style={{ height: spacing.xxl }} />
      </ScrollView>

      <View
        style={[
          styles.bottomBar,
          {
            backgroundColor: colors.card,
            borderTopColor: colors.line,
            padding: spacing.md,
            paddingBottom: spacing.md + insets.bottom / 2,
          },
        ]}
      >
        <Button
          testID="details-favourite"
          variant={saved ? 'dark' : 'primary'}
          icon={saved ? 'check' : 'heart'}
          title={saved ? 'Saved to favourites' : 'Add to favourites'}
          accessibilityHint={
            saved ? 'Removes this book from favourites' : undefined
          }
          onPress={onToggle}
        />
      </View>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  content: { width: '100%', alignSelf: 'center' },
  hero: { flexDirection: 'row', alignItems: 'flex-start' },
  heroText: { flex: 1 },
  inline: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  flex: { flex: 1 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap' },
  quote: { borderLeftWidth: 3 },
  italic: { fontStyle: 'italic' },
  bottomBar: { borderTopWidth: 1 },
});
