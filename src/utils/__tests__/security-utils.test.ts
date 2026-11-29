/** SECURITY: input used in URLs is validated and secrets never reach logs. */
import { extractWorkId } from '../extractWorkId';
import { logger, redact } from '../logger';
import { FAKE_ACCESS } from '../../test-utils';

describe('extractWorkId', () => {
  it.each([
    ['OL45804W', 'OL45804W'],
    ['/works/OL45804W', 'OL45804W'],
    ['  OL1W ', 'OL1W'],
  ])('accepts %p', (input, expected) => {
    expect(extractWorkId(input)).toBe(expected);
  });

  it.each([
    ['../../etc/passwd'],
    ['/works/../authors/OL1A'],
    ['OL1A'],
    ['OL45804W?x=1'],
    ['OL45804W/../../'],
    ['https://evil.example/OL1W'],
    [''],
    [null],
    [42],
  ])('rejects %p', input => {
    expect(extractWorkId(input)).toBeNull();
  });
});

describe('logger redaction', () => {
  it('redacts token, password and authorization fields at any depth', () => {
    const out = redact({
      username: 'emilys',
      password: 'emilyspass',
      session: { accessToken: FAKE_ACCESS, refreshToken: 'abc' },
      headers: { Authorization: `Bearer ${FAKE_ACCESS}` },
    });
    const text = JSON.stringify(out);
    expect(text).toContain('emilys');
    expect(text).not.toContain('emilyspass');
    expect(text).not.toContain(FAKE_ACCESS);
    expect(text).toContain('[REDACTED]');
  });

  it('redacts bearer tokens and JWTs inside plain strings', () => {
    expect(redact(`failed with Bearer ${FAKE_ACCESS}`)).toBe(
      'failed with Bearer [REDACTED]',
    );
    expect(redact(`token=${FAKE_ACCESS}`)).toBe('token=[REDACTED]');
  });

  it('never prints a token to the console', () => {
    const spy = jest.spyOn(console, 'warn').mockImplementation(() => {});
    logger.warn('refresh failed', { accessToken: FAKE_ACCESS });
    const printed = JSON.stringify(spy.mock.calls);
    expect(printed).not.toContain(FAKE_ACCESS);
    spy.mockRestore();
  });
});
