export type ApiErrorBody = {
  ok: false
  error: string
  message?: string
  fields?: Record<string, string>
}

export async function readApiError(response: Response): Promise<{ message: string; fields: Record<string, string> }> {
  try {
    const data = (await response.json()) as Partial<ApiErrorBody>
    const fields = data.fields ?? {}
    const message = data.message || Object.values(fields)[0] || 'تعذر إرسال الطلب.'

    return { message, fields }
  } catch {
    return { message: 'تعذر إرسال الطلب.', fields: {} }
  }
}
