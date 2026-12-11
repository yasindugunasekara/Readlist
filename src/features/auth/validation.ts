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

const email = z
  .string()
  .trim()
  .min(1, 'Enter your email')
  .max(254, 'Email is too long')
  .pipe(z.email('Enter a valid email address'));

const newPassword = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(64, 'Password must be 64 characters or fewer')
  .regex(/[A-Za-z]/, 'Password needs at least one letter')
  .regex(/\d/, 'Password needs at least one number');

export const registerSchema = z
  .object({
    firstName: personName('first name'),
    lastName: personName('last name'),
    username,
    email,
    password: newPassword,
    confirmPassword: z.string().min(1, 'Confirm your password'),
  })
  .refine(v => v.password === v.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match',
  });

/** Profile: change email. `current` is the email shown now. */
export const changeEmailSchema = (current: string) =>
  z.object({
    email: email.refine(
      v => v.toLowerCase() !== current.trim().toLowerCase(),
      'This is already your email',
    ),
  });

/**
 * Profile: change name. `current` is the name shown now. The comparison is
 * case-sensitive so a capitalisation fix ("emily" -> "Emily") is allowed.
 */
export const changeNameSchema = (current: {
  firstName: string;
  lastName: string;
}) =>
  z
    .object({
      firstName: personName('first name'),
      lastName: personName('last name'),
    })
    .refine(
      v =>
        v.firstName !== current.firstName.trim() ||
        v.lastName !== current.lastName.trim(),
      { path: ['firstName'], message: 'This is already your name' },
    );

/** Profile: change password (the current one is checked with the server). */
export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Enter your current password'),
    newPassword,
    confirmPassword: z.string().min(1, 'Confirm your new password'),
  })
  .refine(v => v.newPassword === v.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match',
  })
  .refine(v => v.newPassword !== v.currentPassword, {
    path: ['newPassword'],
    message: 'Choose a password you have not used here',
  });

export type LoginForm = z.infer<typeof loginSchema>;
export type LoginFormInput = z.input<typeof loginSchema>;
export type RegisterForm = z.infer<typeof registerSchema>;
export type RegisterFormInput = z.input<typeof registerSchema>;
export type ChangeEmailForm = { email: string };
export type ChangeNameForm = { firstName: string; lastName: string };
export type ChangePasswordForm = z.infer<typeof changePasswordSchema>;
