import { z } from 'zod';

const email = z.string().trim().min(1, 'Email is required').pipe(z.email('Enter a valid email address'));

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Password is required'),
});

export const signupSchema = z
  .object({
    displayName: z.string().trim().min(2, 'At least 2 characters').max(40, 'At most 40 characters'),
    email,
    password: z.string().min(6, 'At least 6 characters'),
    confirmPassword: z.string(),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: 'Passwords don’t match',
    path: ['confirmPassword'],
  });
