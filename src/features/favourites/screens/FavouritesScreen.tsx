import React, { useCallback } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { useAppSelector } from '../../../app/hooks';
import {
  AppText,
  EmptyState,
  ScreenBackground,
  ScreenHeader,
} from '../../../components/ui';
import type { FavouritesStackScreenProps } from '../../../navigation/types';
import { useTheme } from '../../../theme';
import { pluralise } from '../../../utils/formatters';
import { BookCard, type BookCardData } from '../../books/components/BookCard';
import { useColumns } from '../../books/useColumns';
import type { FavouriteBook } from '../favouritesSlice';
import { selectFavouriteList } from '../selectors';
import { useFavourites } from '../useFavouriteToggle';

function toCard(f: FavouriteBook): BookCardData {
  return {
    workId: f.workId,
    title: f.title,
    author: f.author,
    coverId: f.coverId,
    label: f.year ? `First published ${f.year}` : null,
    year: f.year,
  };
}

export function FavouritesScreen({
  navigation,
}: FavouritesStackScreenProps<'FavouriteList'>) {
  const { spacing, layout } = useTheme();
  const favourites = useAppSelector(selectFavouriteList);
  const columns = useColumns();
  const { toggle } = useFavourites();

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

  return (
    <ScreenBackground>
      <FlatList
        showsVerticalScrollIndicator={false}
        testID="favourites-list"
        key={`cols-${columns}`}
        data={favourites.map(toCard)}
        numColumns={columns}
        keyExtractor={item => item.workId}
        renderItem={({ item, index }) => (
          <View style={[styles.cell, { padding: spacing.xs }]}>
            <BookCard
              index={index}
              book={item}
              isFavourite
              onPress={openBook}
              onToggleFavourite={onToggle}
            />
          </View>
        )}
        ListHeaderComponent={
          <View style={{ paddingBottom: spacing.sm }}>
            <ScreenHeader
              eyebrow={
                favourites.length > 0
                  ? pluralise(favourites.length, 'saved book')
                  : 'Your list'
              }
              title={
                <>
                  My{' '}
                  <AppText variant="h1" tone="brandDark">
                    favourites
                  </AppText>
                </>
              }
              subtitle="Saved on this device, even after you close the app."
            />
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            icon="heart"
            title="No saved books yet"
            message="Tap the heart on any book to keep it here."
            actionLabel="Browse books"
            onAction={() =>
              navigation.navigate('HomeTab', { screen: 'BookList' })
            }
          />
        }
        contentContainerStyle={[
          styles.content,
          {
            paddingHorizontal: spacing.sm,
            paddingBottom: spacing.xl,
            maxWidth: layout.maxContentWidth,
          },
        ]}
      />
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, width: '100%', alignSelf: 'center' },
  cell: { flex: 1 },
});
