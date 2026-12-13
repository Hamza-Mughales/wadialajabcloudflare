import { z } from 'zod'

export const MAX_FILES = 5
export const MAX_FILE_BYTES = 5 * 1024 * 1024

export const applicationFieldsSchema = z.object({
  name: z
    .string({ required_error: 'يرجى إدخال الاسم الثلاثي' })
    .trim()
    .min(2, 'يرجى إدخال الاسم الثلاثي')
    .max(255, 'الاسم طويل جداً'),
  phone: z
    .string({ required_error: 'يرجى إدخال رقم الهاتف' })
    .trim()
    .min(7, 'رقم الهاتف قصير جداً')
    .max(20, 'رقم الهاتف طويل جداً')
    .regex(/^[\d+\s()-]+$/, 'رقم الهاتف يحتوي على رموز غير مسموحة'),
  description: z
    .string({ required_error: 'يرجى شرح الحالة' })
    .trim()
    .min(5, 'الشرح يجب أن يكون 5 أحرف على الأقل')
    .max(4000, 'الشرح طويل جداً'),
  turnstileToken: z.string({ required_error: 'يرجى إكمال التحقق' }).trim().min(1, 'يرجى إكمال التحقق').max(2048),
  company: z.string().max(200).optional(),
})

export type ApplicationFields = z.infer<typeof applicationFieldsSchema>

export type PreparedFile = {
  originalName: string
  contentType: 'image/jpeg' | 'image/png' | 'application/pdf'
  bytes: ArrayBuffer
}

export function detectFileType(bytes: Uint8Array): PreparedFile['contentType'] | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return 'image/jpeg'
  }

  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return 'image/png'
  }

  if (
    bytes.length >= 5 &&
    bytes[0] === 0x25 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x44 &&
    bytes[3] === 0x46 &&
    bytes[4] === 0x2d
  ) {
    return 'application/pdf'
  }

  return null
}

export function safeFileName(name: string): string {
  const base = name.split(/[/\\]/).pop() ?? 'file'
  const cleaned = base.replace(/[^\w.\-\u0600-\u06FF ]+/g, '').trim()

  return (cleaned || 'file').slice(0, 120)
}

export async function prepareFiles(files: File[]): Promise<{ files: PreparedFile[] } | { error: string }> {
  if (files.length > MAX_FILES) {
    return { error: 'يمكن إرفاق 5 ملفات كحد أقصى' }
  }

  const prepared: PreparedFile[] = []

  for (const file of files) {
    if (file.size <= 0) {
      return { error: 'أحد الملفات فارغ' }
    }

    if (file.size > MAX_FILE_BYTES) {
      return { error: 'حجم الملف يجب ألا يتجاوز 5 ميجابايت' }
    }

    const bytes = await file.arrayBuffer()
    const contentType = detectFileType(new Uint8Array(bytes))

    if (!contentType) {
      return { error: 'يجب أن تكون الملفات بصيغة JPG, PNG أو PDF' }
    }

    prepared.push({
      originalName: safeFileName(file.name),
      contentType,
      bytes,
    })
  }

  return { files: prepared }
}
