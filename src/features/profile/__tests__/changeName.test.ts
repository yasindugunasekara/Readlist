/**
 * Profile: change name. DummyJSON accepts PUT /users/:id but does not save
 * it, so the app keeps the new name locally (per user id) and shows it
 * after a restart and on the next sign-in.
 */
import { sessionStarted } from '../../auth/authSlice';
import { UPDATE_FAILED } from '../../auth/authThunks';
import { changeName } from '../profileThunks';
import { changeNameSchema } from '../../auth/validation';
import { selectDisplayUser } from '../selectors';
import { EMILY, jsonResponse, makeTestStore } from '../../../test-utils';

const fetchMock = jest.fn();

beforeEach(() => {
  fetchMock.mockReset();
  globalThis.fetch = fetchMock as unknown as typeof fetch;
});

function signedInStore() {
  const store = makeTestStore();
  store.dispatch(sessionStarted(EMILY));
  return store;
}

describe('changeNameSchema', () => {
  const schema = changeNameSchema({ firstName: 'Emily', lastName: 'Johnson' });

  it('accepts a new name and trims spaces', () => {
    const result = schema.safeParse({
      firstName: '  Emma ',
      lastName: 'Stone ',
    });
    expect(result.success).toBe(true);
    expect(result.data).toEqual({ firstName: 'Emma', lastName: 'Stone' });
  });

  it('rejects empty names and digits with clear messages', () => {
    const result = schema.safeParse({ firstName: '', lastName: 'J0hnson' });
    const messages = result.error?.issues.map(i => i.message);
    expect(messages).toEqual(
      expect.arrayContaining([
        'Enter your first name',
        'Use letters only in your last name',
      ]),
    );
  });

  it('rejects the name the user already has', () => {
    const result = schema.safeParse({
      firstName: 'Emily ',
      lastName: ' Johnson',
    });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0].message).toBe('This is already your name');
  });

  it('allows fixing only the capitalisation', () => {
    const lower = changeNameSchema({ firstName: 'emily', lastName: 'johnson' });
    expect(
      lower.safeParse({ firstName: 'Emily', lastName: 'Johnson' }).success,
    ).toBe(true);
  });
});

describe('changeName', () => {
  it('sends the new name to DummyJSON and shows it everywhere', async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse({ ...EMILY, firstName: 'Emma', lastName: 'Stone' }),
    );
    const store = signedInStore();

    const result = await store.dispatch(
      changeName({ firstName: 'Emma', lastName: 'Stone' }),
    );

    expect(result.meta.requestStatus).toBe('fulfilled');
    const request = fetchMock.mock.calls[0][0] as Request;
    expect(request.method).toBe('PUT');
    expect(request.url).toMatch(/\/users\/1$/);
    expect(await request.json()).toEqual({
      firstName: 'Emma',
      lastName: 'Stone',
    });
    expect(selectDisplayUser(store.getState())).toMatchObject({
      firstName: 'Emma',
      lastName: 'Stone',
    });
  });

  it('keeps the new name after the next sign-in returns the old one', async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse({ ...EMILY, firstName: 'Emma', lastName: 'Stone' }),
    );
    const store = signedInStore();
    await store.dispatch(changeName({ firstName: 'Emma', lastName: 'Stone' }));

    // DummyJSON does not save the change, so /auth/me returns the original.
    store.dispatch(sessionStarted(EMILY));

    expect(selectDisplayUser(store.getState())).toMatchObject({
      firstName: 'Emma',
      lastName: 'Stone',
    });
  });

  it('does not show a saved name to a different user', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(EMILY));
    const store = signedInStore();
    await store.dispatch(changeName({ firstName: 'Emma', lastName: 'Stone' }));

    store.dispatch(
      sessionStarted({ ...EMILY, id: 2, firstName: 'Michael', lastName: 'W' }),
    );

    expect(selectDisplayUser(store.getState())?.firstName).toBe('Michael');
  });

  it('keeps the old name and explains the problem when the request fails', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({ message: 'down' }, 500));
    const store = signedInStore();

    const result = await store.dispatch(
      changeName({ firstName: 'Emma', lastName: 'Stone' }),
    );

    expect(result.payload).toBe(UPDATE_FAILED);
    expect(selectDisplayUser(store.getState())?.firstName).toBe('Emily');
  });
});
