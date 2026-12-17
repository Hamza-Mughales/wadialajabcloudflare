import { z } from 'zod'
import { applicationFieldsSchema } from './application'
import { subscriberSchema } from './subscriber'

export const applicationStatuses = ['pending', 'under_review', 'approved', 'rejected', 'completed'] as const

export type ApplicationStatus = (typeof applicationStatuses)[number]

export const loginSchema = z.object({
  email: z.string().trim().email('البريد الإلكتروني غير صالح').max(255, 'البريد الإلكتروني طويل جداً'),
  password: z.string().min(1, 'يرجى إدخال كلمة المرور').max(500, 'كلمة المرور طويلة جداً'),
})

export const applicationUpdateSchema = applicationFieldsSchema
  .pick({
    name: true,
    phone: true,
    description: true,
  })
  .extend({
    status: z.enum(applicationStatuses, { errorMap: () => ({ message: 'الحالة غير صالحة' }) }),
    adminNotes: z
      .union([z.string().trim().max(4000, 'الملاحظات طويلة جداً'), z.null()])
      .optional()
      .transform((value) => (value ? value : null)),
  })

export const subscriberUpdateSchema = subscriberSchema.pick({
  name: true,
  phone: true,
  amount: true,
  email: true,
})
