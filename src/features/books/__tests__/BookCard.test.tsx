import React from 'react';
import { fireEvent, screen } from '@testing-library/react-native';
import { renderWithProviders } from '../../../test-utils';
import { BookCard, BookCardData } from '../components/BookCard';
import { ListFooter } from '../components/ListFooter';

const book: BookCardData = {
  workId: 'OL893415W',
  title: 'Dune',
  author: 'Frank Herbert',
  coverId: null,
  label: 'First published 1965',
  meta: '120 editions',
};

describe('BookCard', () => {
  it('shows the title, author and meta', async () => {
    await renderWithProviders(
      <BookCard
        book={book}
        isFavourite={false}
        onPress={jest.fn()}
        onToggleFavourite={jest.fn()}
      />,
    );
    expect(screen.getByText('Dune')).toBeTruthy();
    expect(screen.getByText('Frank Herbert')).toBeTruthy();
    expect(screen.getByText('120 editions')).toBeTruthy();
    expect(screen.getByLabelText('No cover available')).toBeTruthy();
  });

  it('opens details with only the work id', async () => {
    const onPress = jest.fn();
    await renderWithProviders(
      <BookCard
        book={book}
        isFavourite={false}
        onPress={onPress}
        onToggleFavourite={jest.fn()}
      />,
    );
    await fireEvent.press(screen.getByTestId('book-card-OL893415W'));
    expect(onPress).toHaveBeenCalledWith('OL893415W');
  });

  it('toggles the favourite with an accessible, state-aware button', async () => {
    const onToggle = jest.fn();
    const { rerender } = await renderWithProviders(
      <BookCard
        book={book}
        isFavourite={false}
        onPress={jest.fn()}
        onToggleFavourite={onToggle}
      />,
    );
    await fireEvent.press(screen.getByLabelText('Add Dune to favourites'));
    expect(onToggle).toHaveBeenCalledWith(book);

    await rerender(
      <BookCard
        book={book}
        isFavourite
        onPress={jest.fn()}
        onToggleFavourite={onToggle}
      />,
    );
    expect(screen.getByLabelText('Remove Dune from favourites')).toBeTruthy();
  });
});

describe('ListFooter', () => {
  it('shows the loading-more indicator', async () => {
    await renderWithProviders(
      <ListFooter
        loadingMore
        reachedEnd={false}
        failed={false}
        onRetry={jest.fn()}
      />,
    );
    expect(screen.getByText('Loading more books…')).toBeTruthy();
  });

  it('offers a retry when the next page fails', async () => {
    const onRetry = jest.fn();
    await renderWithProviders(
      <ListFooter
        loadingMore={false}
        reachedEnd={false}
        failed
        onRetry={onRetry}
      />,
    );
    await fireEvent.press(screen.getByText('Try again'));
    expect(onRetry).toHaveBeenCalled();
  });

  it('tells the user when the end is reached', async () => {
    await renderWithProviders(
      <ListFooter
        loadingMore={false}
        reachedEnd
        failed={false}
        onRetry={jest.fn()}
      />,
    );
    expect(screen.getByText("You've reached the end")).toBeTruthy();
  });
});
