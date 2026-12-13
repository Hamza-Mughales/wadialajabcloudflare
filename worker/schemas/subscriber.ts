import { z } from 'zod'

const phone = z
  .string({ required_error: 'يرجى إدخال رقم الهاتف' })
  .trim()
  .min(7, 'رقم الهاتف قصير جداً')
  .max(20, 'رقم الهاتف طويل جداً')
  .regex(/^[\d+\s()-]+$/, 'رقم الهاتف يحتوي على رموز غير مسموحة')

export const subscriberSchema = z.object({
  name: z
    .string({ required_error: 'يرجى إدخال الاسم الكامل' })
    .trim()
    .min(2, 'يرجى إدخال الاسم الكامل')
    .max(255, 'الاسم طويل جداً'),
  phone,
  amount: z.coerce
    .number({ invalid_type_error: 'يرجى إدخال مبلغ صحيح' })
    .min(1, 'المبلغ الشهري يجب أن يكون 1 على الأقل')
    .max(10_000_000, 'المبلغ أكبر من الحد المسموح'),
  email: z
    .union([
      z.literal(''),
      z.string().trim().max(255, 'البريد الإلكتروني طويل جداً').email('البريد الإلكتروني غير صالح'),
    ])
    .optional()
    .transform((value) => (value ? value : null)),
  turnstileToken: z.string({ required_error: 'يرجى إكمال التحقق' }).trim().min(1, 'يرجى إكمال التحقق').max(2048),
  company: z.string().max(200).optional(),
})

export type SubscriberInput = z.infer<typeof subscriberSchema>
