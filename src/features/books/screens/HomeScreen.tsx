import React, { useCallback, useMemo, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { useAppSelector } from '../../../app/hooks';
import {
  AppText,
  Avatar,
  EmptyState,
  ErrorView,
  Notice,
  ScreenBackground,
  ScreenHeader,
  SkeletonList,
} from '../../../components/ui';
import type { HomeStackScreenProps } from '../../../navigation/types';
import { useTheme } from '../../../theme';
import { formatAuthors, pluralise } from '../../../utils/formatters';
import { selectDisplayUser } from '../../profile/selectors';
import { useFavourites } from '../../favourites/useFavouriteToggle';
import { BookCard, type BookCardData } from '../components/BookCard';
import { ListFooter } from '../components/ListFooter';
import { SearchBar } from '../components/SearchBar';
import { SubjectChips } from '../components/SubjectChips';
import { DEFAULT_SUBJECT, SUBJECTS, type Subject } from '../subjects';
import type { BookSummary } from '../types';
import { useBookFeed } from '../useBookFeed';
import { useColumns } from '../useColumns';
import { useDebouncedValue } from '../useDebouncedValue';

function toCard(book: BookSummary): BookCardData {
  return {
    workId: book.workId,
    title: book.title,
    author: formatAuthors(book.authors),
    coverId: book.coverId,
    label: book.firstPublishYear
      ? `First published ${book.firstPublishYear}`
      : null,
    meta:
      book.editionCount > 0 ? pluralise(book.editionCount, 'edition') : null,
    year: book.firstPublishYear ? String(book.firstPublishYear) : null,
  };
}

export function HomeScreen({ navigation }: HomeStackScreenProps<'BookList'>) {
  const { colors, spacing, layout } = useTheme();
  const user = useAppSelector(selectDisplayUser);
  const [subject, setSubject] = useState<Subject>(DEFAULT_SUBJECT);
  const [searchText, setSearchText] = useState('');
  const search = useDebouncedValue(searchText.trim(), 400);
  const searching = search.length > 0;
  const feed = useBookFeed(subject, search);
  const columns = useColumns();
  const { isFavourite, toggle } = useFavourites();

  const cards = useMemo(() => feed.books.map(toCard), [feed.books]);
  const subjectLabel =
    SUBJECTS.find(s => s.value === subject)?.label ?? subject;

  const openBook = useCallback(
    (workId: string) => navigation.navigate('BookDetails', { workId }),
    [navigation],
  );
  const onToggle = useCallback(
    (b: BookCardData) =>
      toggle({
        workId: b.workId,
        title: b.title,
        author: b.author,
        coverId: b.coverId,
        year: b.year ?? null,
      }),
    [toggle],
  );

  const header = (
    <View style={{ gap: spacing.md, paddingBottom: spacing.md }}>
      <ScreenHeader
        eyebrow="ReadList"
        title={
          <>
            Hi,{' '}
            <AppText variant="h1" tone="brandDark">
              {user?.firstName ?? 'reader'}
            </AppText>
          </>
        }
        subtitle="What will you read next?"
        right={
          <Avatar name={`${user?.firstName ?? ''} ${user?.lastName ?? ''}`} />
        }
      />
      <SearchBar value={searchText} onChangeText={setSearchText} />
      {feed.refreshFailed ? (
        <View style={{ paddingHorizontal: spacing.md }}>
          <Notice
            tone="danger"
            testID="refresh-error"
            message="Couldn't refresh the books. Pull down to try again."
          />
        </View>
      ) : null}
      {searching ? null : (
        <SubjectChips value={subject} onChange={setSubject} />
      )}
      {feed.books.length > 0 ? (
        <AppText
          variant="label"
          tone="muted"
          style={{ paddingHorizontal: spacing.md }}
        >
          {searching
            ? `${feed.total.toLocaleString()} results for “${search}”`
            : `${feed.total.toLocaleString()} ${subjectLabel} books`}
        </AppText>
      ) : null}
    </View>
  );

  let body: React.ReactElement | undefined;
  if (feed.isInitialLoading) {
    body = <SkeletonList />;
  } else if (feed.isInitialError) {
    body = <ErrorView onRetry={feed.retry} />;
  } else if (feed.isEmpty) {
    body = searching ? (
      <EmptyState
        icon="search"
        title="No matches"
        message={`No books match “${search}”. Try another title or author.`}
        actionLabel="Clear search"
        onAction={() => setSearchText('')}
      />
    ) : (
      <EmptyState
        icon="book"
        title="No books found"
        message={`We couldn't find any ${subjectLabel} books right now.`}
        actionLabel="Show fiction"
        onAction={() => setSubject(DEFAULT_SUBJECT)}
      />
    );
  }

  return (
    <ScreenBackground>
      <FlatList
        showsVerticalScrollIndicator={false}
        testID="book-list"
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        key={`cols-${columns}`}
        data={body ? [] : cards}
        numColumns={columns}
        keyExtractor={item => item.workId}
        renderItem={({ item, index }) => (
          <View style={[styles.cell, { padding: spacing.xs }]}>
            <BookCard
              index={index}
              book={item}
              isFavourite={isFavourite(item.workId)}
              onPress={openBook}
              onToggleFavourite={onToggle}
            />
          </View>
        )}
        ListHeaderComponent={header}
        ListEmptyComponent={body}
        ListFooterComponent={
          body ? undefined : (
            <ListFooter
              loadingMore={feed.isLoadingMore}
              reachedEnd={feed.reachedEnd}
              failed={feed.loadMoreFailed}
              onRetry={feed.retryMore}
            />
          )
        }
        onEndReached={feed.loadMore}
        onEndReachedThreshold={0.5}
        refreshControl={
          <RefreshControl
            refreshing={feed.refreshing}
            onRefresh={feed.refresh}
            colors={[colors.brandDark]}
            tintColor={colors.brandDark}
            progressBackgroundColor={colors.card}
          />
        }
        contentContainerStyle={[
          styles.content,
          { paddingHorizontal: spacing.sm, maxWidth: layout.maxContentWidth },
        ]}
        initialNumToRender={8}
        windowSize={7}
        removeClippedSubviews
      />
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, width: '100%', alignSelf: 'center' },
  cell: { flex: 1 },
});
