/** Network configuration. Every base URL is HTTPS only. */
export const config = {
  authBaseUrl: 'https://dummyjson.com',
  booksBaseUrl: 'https://openlibrary.org',
  coversBaseUrl: 'https://covers.openlibrary.org',
  requestTimeoutMs: 15000,
  sessionMinutes: 60,
  pageSize: 20,
} as const;
