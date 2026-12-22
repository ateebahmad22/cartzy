import { z } from 'zod'
import { MAX_ITEM_QUANTITY } from './catalog'

const emailSchema = z
  .string()
  .trim()
  .min(3, 'Enter your email address')
  .max(254, 'Email address is too long')
  .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Enter a valid email address')
  .transform((value) => value.toLowerCase())

export const signInSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Enter your password').max(128, 'Password is too long'),
})

export const signUpSchema = z.object({
  name: z.string().trim().min(2, 'Enter your full name').max(80, 'Name is too long'),
  email: emailSchema,
  password: z
    .string()
    .min(8, 'Use at least 8 characters for your password')
    .max(128, 'Password is too long'),
})

export const cartAddSchema = z.object({
  productId: z.string().min(1, 'Missing product').max(80, 'Invalid product'),
  quantity: z.number().int().min(1).max(MAX_ITEM_QUANTITY).optional(),
})

export const cartUpdateSchema = z.object({
  productId: z.string().min(1, 'Missing product').max(80, 'Invalid product'),
  quantity: z.number().int().min(0).max(MAX_ITEM_QUANTITY, `You can order up to ${MAX_ITEM_QUANTITY} of an item`),
})

export const addressSchema = z.object({
  fullName: z.string().trim().min(2, 'Enter the recipient’s full name').max(80, 'Name is too long'),
  phone: z
    .string()
    .trim()
    .max(30, 'Phone number is too long')
    .refine((value) => value === '' || /^[+0-9()\-.\s]{7,30}$/.test(value), 'Enter a valid phone number')
    .optional()
    .default(''),
  addressLine1: z.string().trim().min(4, 'Enter a street address').max(120, 'Address is too long'),
  addressLine2: z.string().trim().max(120, 'Address line 2 is too long').optional().default(''),
  city: z.string().trim().min(2, 'Enter a city').max(60, 'City is too long'),
  state: z.string().trim().min(2, 'Enter a state or region').max(60, 'State is too long'),
  postalCode: z
    .string()
    .trim()
    .min(3, 'Enter a postal code')
    .max(12, 'Postal code is too long')
    .regex(/^[A-Za-z0-9][A-Za-z0-9 -]*$/, 'Enter a valid postal code'),
  country: z.string().trim().min(2, 'Choose a country').max(56, 'Country is too long'),
})

export type AddressInput = z.infer<typeof addressSchema>

export const COUNTRIES = [
  'United States',
  'Canada',
  'United Kingdom',
  'Australia',
  'New Zealand',
  'Ireland',
  'Germany',
  'France',
  'Netherlands',
  'Sweden',
  'Singapore',
  'United Arab Emirates',
  'India',
] as const

export function firstIssueMessage(error: z.ZodError, fallback: string): string {
  return error.issues[0]?.message ?? fallback
}
