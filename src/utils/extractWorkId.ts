const WORK_ID = /^OL\d{1,12}W$/;

/**
 * Accepts an Open Library work id ("OL45804W") or key ("/works/OL45804W")
 * and returns the bare id, or null when it is not a valid work id.
 * Validating before building a URL prevents path injection
 * (e.g. "../../authors").
 */
export function extractWorkId(input: unknown): string | null {
  if (typeof input !== 'string') {
    return null;
  }
  const trimmed = input.trim();
  const id = trimmed.startsWith('/works/')
    ? trimmed.slice('/works/'.length)
    : trimmed;
  return WORK_ID.test(id) ? id : null;
}
