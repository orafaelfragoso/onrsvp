import { z } from 'zod'

const optionalStringValue = z.union([z.string(), z.undefined()])

export const signInSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email address.'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters.')
    .max(128, 'Password must be at most 128 characters.'),
  rememberMe: z.boolean(),
  callbackURL: optionalStringValue,
})

export const signUpSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'Name must be at least 2 characters.')
      .max(80, 'Name must be at most 80 characters.'),
    email: z.string().trim().toLowerCase().email('Enter a valid email address.'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters.')
      .max(128, 'Password must be at most 128 characters.'),
    confirmPassword: z.string().min(8, 'Confirm your password.').max(128, 'Confirm your password.'),
    callbackURL: optionalStringValue,
  })
  .refine((value) => value.password === value.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match.',
  })

export type SignInInput = {
  email: string
  password: string
  rememberMe: boolean
  callbackURL?: string
}

export type SignUpInput = {
  name: string
  email: string
  password: string
  confirmPassword: string
  callbackURL?: string
}
