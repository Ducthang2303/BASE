/**
 * Lớp lưu trữ DUY NHẤT của e-form (form + bài nộp). Hiện dùng localStorage của trình duyệt.
 * Khi chuyển lên server: viết lại file này bằng `api` (core/services/api.ts) + path trong `API`
 * (core/constants/api-endpoints.ts), giữ nguyên chữ ký hàm để component không phải sửa.
 * Chỉ gọi phía client sau khi mount.
 */
import type { FormSchema, Submission } from '@/core/types/e-form'

const FORMS_KEY = 'e-form:forms'
const SUBMISSIONS_KEY = 'e-form:submissions'

export class StorageFullError extends Error {
  constructor() {
    super('Bộ nhớ trình duyệt đã đầy. Hãy xoá bớt bài nộp hoặc dùng file nhỏ hơn.')
    this.name = 'StorageFullError'
  }
}

function read<T>(key: string): T[] {
  try {
    const raw = window.localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T[]) : []
  } catch {
    return []
  }
}

function write<T>(key: string, items: T[]): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(items))
  } catch (error) {
    if (error instanceof DOMException && error.name === 'QuotaExceededError') {
      throw new StorageFullError()
    }
    throw error
  }
}

const byNewest = (a: { updatedAt?: string; submittedAt?: string }, b: typeof a) =>
  (b.updatedAt ?? b.submittedAt ?? '').localeCompare(a.updatedAt ?? a.submittedAt ?? '')

export async function listForms(): Promise<FormSchema[]> {
  return read<FormSchema>(FORMS_KEY).sort(byNewest)
}

export async function getForm(id: string): Promise<FormSchema | null> {
  return read<FormSchema>(FORMS_KEY).find((f) => f.id === id) ?? null
}

export async function saveForm(form: FormSchema): Promise<void> {
  const forms = read<FormSchema>(FORMS_KEY).filter((f) => f.id !== form.id)
  write(FORMS_KEY, [...forms, form])
}

export async function deleteForm(id: string): Promise<void> {
  write(
    FORMS_KEY,
    read<FormSchema>(FORMS_KEY).filter((f) => f.id !== id),
  )
  write(
    SUBMISSIONS_KEY,
    read<Submission>(SUBMISSIONS_KEY).filter((s) => s.formId !== id),
  )
}

export async function listSubmissions(formId: string): Promise<Submission[]> {
  return read<Submission>(SUBMISSIONS_KEY)
    .filter((s) => s.formId === formId)
    .sort(byNewest)
}

export async function saveSubmission(submission: Submission): Promise<void> {
  write(SUBMISSIONS_KEY, [...read<Submission>(SUBMISSIONS_KEY), submission])
}

export async function deleteSubmission(id: string): Promise<void> {
  write(
    SUBMISSIONS_KEY,
    read<Submission>(SUBMISSIONS_KEY).filter((s) => s.id !== id),
  )
}
