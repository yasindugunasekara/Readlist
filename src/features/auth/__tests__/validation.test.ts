import { loginSchema, registerSchema } from '../validation';

const validRegister = {
  firstName: 'Yasindu',
  lastName: 'Perera',
  username: 'yasindu_p',
  email: 'yasindu@example.com',
  password: 'reading123',
  confirmPassword: 'reading123',
};

function firstError(result: {
  success: boolean;
  error?: { issues: { message: string }[] };
}) {
  return result.success ? null : result.error?.issues[0]?.message;
}

describe('loginSchema', () => {
  it('accepts a valid username and password', () => {
    expect(
      loginSchema.safeParse({ username: 'emilys', password: 'emilyspass' })
        .success,
    ).toBe(true);
  });

  it('trims surrounding spaces from the username', () => {
    const parsed = loginSchema.parse({
      username: '  emilys ',
      password: 'emilyspass',
    });
    expect(parsed.username).toBe('emilys');
  });

  it.each([
    ['', 'Enter your username'],
    ['   ', 'Enter your username'],
    ['ab', 'Username must be at least 3 characters'],
    ['a'.repeat(31), 'Username must be 30 characters or fewer'],
  ])('rejects username %p with "%s"', (username, message) => {
    expect(
      firstError(loginSchema.safeParse({ username, password: 'secret12' })),
    ).toBe(message);
  });

  it.each([
    ["admin' OR 1=1 --"],
    ['<script>alert(1)</script>'],
    ['../../etc/passwd'],
    ['emily s'],
  ])('security: rejects injection-style username %p', username => {
    expect(
      loginSchema.safeParse({ username, password: 'secret12' }).success,
    ).toBe(false);
  });

  it('requires a password of 6 to 64 characters', () => {
    expect(
      firstError(loginSchema.safeParse({ username: 'emilys', password: '' })),
    ).toBe('Enter your password');
    expect(
      firstError(
        loginSchema.safeParse({ username: 'emilys', password: '12345' }),
      ),
    ).toBe('Password must be at least 6 characters');
    expect(
      loginSchema.safeParse({ username: 'emilys', password: 'x'.repeat(65) })
        .success,
    ).toBe(false);
  });
});

describe('registerSchema', () => {
  it('accepts a complete, valid form', () => {
    expect(registerSchema.safeParse(validRegister).success).toBe(true);
  });

  it('rejects an invalid email', () => {
    const r = registerSchema.safeParse({
      ...validRegister,
      email: 'not-an-email',
    });
    expect(firstError(r)).toBe('Enter a valid email address');
  });

  it('requires a password with letters and numbers, 8+ characters', () => {
    expect(
      firstError(
        registerSchema.safeParse({
          ...validRegister,
          password: 'short1',
          confirmPassword: 'short1',
        }),
      ),
    ).toBe('Password must be at least 8 characters');
    expect(
      firstError(
        registerSchema.safeParse({
          ...validRegister,
          password: 'onlyletters',
          confirmPassword: 'onlyletters',
        }),
      ),
    ).toBe('Password needs at least one number');
    expect(
      firstError(
        registerSchema.safeParse({
          ...validRegister,
          password: '12345678',
          confirmPassword: '12345678',
        }),
      ),
    ).toBe('Password needs at least one letter');
  });

  it('reports mismatched passwords on the confirm field', () => {
    const r = registerSchema.safeParse({
      ...validRegister,
      confirmPassword: 'different1',
    });
    expect(r.success).toBe(false);
    if (!r.success) {
      expect(r.error.issues[0].path).toEqual(['confirmPassword']);
      expect(r.error.issues[0].message).toBe('Passwords do not match');
    }
  });

  it('security: rejects markup in name fields', () => {
    const r = registerSchema.safeParse({
      ...validRegister,
      firstName: '<img src=x>',
    });
    expect(firstError(r)).toBe('Use letters only in your first name');
  });
});
