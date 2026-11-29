import { z } from 'zod';

const USERNAME = /^[A-Za-z0-9._-]+$/;
const NAME = /^[\p{L}][\p{L}' -]*$/u;

const username = z
  .string()
  .trim()
  .min(1, 'Enter your username')
  .min(3, 'Username must be at least 3 characters')
  .max(30, 'Username must be 30 characters or fewer')
  .regex(USERNAME, 'Use only letters, numbers, dots, dashes or underscores');

export const loginSchema = z.object({
  username,
  password: z
    .string()
    .min(1, 'Enter your password')
    .min(6, 'Password must be at least 6 characters')
    .max(64, 'Password must be 64 characters or fewer'),
});

const personName = (field: string) =>
  z
    .string()
    .trim()
    .min(1, `Enter your ${field}`)
    .max(
      40,
      `${field[0].toUpperCase()}${field.slice(
        1,
      )} must be 40 characters or fewer`,
    )
    .regex(NAME, `Use letters only in your ${field}`);

export const registerSchema = z
  .object({
    firstName: personName('first name'),
    lastName: personName('last name'),
    username,
    email: z
      .string()
      .trim()
      .min(1, 'Enter your email')
      .max(254, 'Email is too long')
      .pipe(z.email('Enter a valid email address')),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .max(64, 'Password must be 64 characters or fewer')
      .regex(/[A-Za-z]/, 'Password needs at least one letter')
      .regex(/\d/, 'Password needs at least one number'),
    confirmPassword: z.string().min(1, 'Confirm your password'),
  })
  .refine(v => v.password === v.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match',
  });

export type LoginForm = z.infer<typeof loginSchema>;
export type LoginFormInput = z.input<typeof loginSchema>;
export type RegisterForm = z.infer<typeof registerSchema>;
export type RegisterFormInput = z.input<typeof registerSchema>;
