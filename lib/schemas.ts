import { z } from 'zod'

import { NIGERIAN_STATES } from './constants'

const PHONE_RE = /^(?:\+?234|0)[789][01]\d{8}$/
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function normalizePhone(value: string) {
  return value.replace(/[\s()-]/g, '')
}

const phoneField = z
  .string()
  .trim()
  .min(1, 'Enter your phone number')
  .refine((v) => PHONE_RE.test(normalizePhone(v)), 'Enter a valid Nigerian number, e.g. 0803 123 4567')

const emailField = z
  .string()
  .trim()
  .min(1, 'Enter your email address')
  .refine((v) => EMAIL_RE.test(v), 'Enter a valid email address')

export const checkoutSchema = z.object({
  customer_name: z
    .string()
    .trim()
    .min(2, 'Enter your full name')
    .max(80, 'Keep your name under 80 characters'),
  phone: phoneField,
  email: emailField,
  address: z
    .string()
    .trim()
    .min(8, 'Enter your full delivery address (street and landmark)')
    .max(200, 'Keep your address under 200 characters'),
  city: z.string().trim().min(2, 'Enter your city or area').max(60, 'Keep your city under 60 characters'),
  state: z
    .string()
    .min(1, 'Choose your state')
    .refine((v) => NIGERIAN_STATES.includes(v), 'Choose a state from the list'),
  note: z.string().trim().max(300, 'Keep your note under 300 characters'),
})

export type CheckoutFormValues = z.infer<typeof checkoutSchema>

export const lookupSchema = z.object({
  identifier: z
    .string()
    .trim()
    .min(5, 'Enter the email address or phone number used at checkout'),
  orderCode: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^NAB-\d{5}$/, 'Order codes look like NAB-10234'),
})

export type LookupFormValues = z.infer<typeof lookupSchema>

export const signUpSchema = z.object({
  name: z.string().trim().min(2, 'Enter your full name').max(80, 'Keep your name under 80 characters'),
  email: emailField,
  password: z.string().min(6, 'Use at least 6 characters'),
})

export type SignUpFormValues = z.infer<typeof signUpSchema>

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, 'Enter your password'),
  // Demo-mode admin credentials are short, so there is no minimum length here.
})

export type LoginFormValues = z.infer<typeof loginSchema>

const CATEGORY_VALUES = ['Classic Clogs', 'Slides', 'Sandals', 'Kids', 'Jibbitz'] as const

export const productSchema = z.object({
  name: z.string().trim().min(2, 'Give the product a name').max(60, 'Keep the name under 60 characters'),
  category: z.enum(CATEGORY_VALUES, { error: 'Choose a category' }),
  price: z
    .string()
    .trim()
    .min(1, 'Enter a price')
    .refine((v) => Number.isFinite(Number(v)) && Number(v) >= 500, 'Minimum price is ₦500'),
  stock: z
    .string()
    .trim()
    .min(1, 'Enter the stock count')
    .refine((v) => /^\d+$/.test(v), 'Stock must be a whole number'),
  description: z
    .string()
    .trim()
    .min(20, 'Write at least 20 characters so customers know what they are buying')
    .max(700, 'Keep the description under 700 characters'),
  sizes: z.array(z.string()).min(1, 'Pick at least one size'),
  colors: z.array(z.string()).min(1, 'Pick at least one colour'),
  images: z.array(z.string()).min(1, 'Add at least one product image'),
  featured: z.boolean(),
})

export type ProductFormValues = z.infer<typeof productSchema>

export const settingsSchema = z.object({
  bank_name: z.string().trim().min(2, 'Enter the bank name').max(50, 'Keep the bank name under 50 characters'),
  account_number: z
    .string()
    .trim()
    .regex(/^\d{10}$/, 'NUBAN account numbers are 10 digits'),
  account_name: z
    .string()
    .trim()
    .min(2, 'Enter the account name')
    .max(60, 'Keep the account name under 60 characters'),
  whatsapp: z
    .string()
    .trim()
    .min(1, 'Enter the WhatsApp number')
    .refine((v) => PHONE_RE.test(normalizePhone(v)), 'Enter a valid Nigerian number, e.g. 0801 234 5678'),
  delivery_fee: z
    .string()
    .trim()
    .min(1, 'Enter the delivery fee')
    .refine((v) => Number.isFinite(Number(v)) && Number(v) >= 0, 'Delivery fee cannot be negative')
    .refine((v) => Number(v) <= 50000, 'Delivery fee looks too high'),
})

export type SettingsFormValues = z.infer<typeof settingsSchema>

export const rejectSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(8, 'Give the customer a clear reason (at least 8 characters)')
    .max(300, 'Keep the reason under 300 characters'),
})

export type RejectFormValues = z.infer<typeof rejectSchema>
