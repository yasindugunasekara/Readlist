/** Quick filters on the Home screen. `value` is the Open Library subject. */
export const SUBJECTS = [
  { label: 'Fiction', value: 'fiction' },
  { label: 'Fantasy', value: 'fantasy' },
  { label: 'Science', value: 'science' },
  { label: 'History', value: 'history' },
  { label: 'Romance', value: 'romance' },
  { label: 'Biography', value: 'biography' },
  { label: 'Mystery', value: 'mystery' },
] as const;

export type Subject = (typeof SUBJECTS)[number]['value'];

export const DEFAULT_SUBJECT: Subject = 'fiction';
