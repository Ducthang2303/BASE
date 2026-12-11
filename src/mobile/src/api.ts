import { accessToken } from './auth';
import { config } from './config';

/** Lỗi theo vỏ chung của backend: { success, data, message, code }. Cùng cách với @aed/shared bản web. */
export class ApiError extends Error {
  constructor(public readonly status: number, public readonly code: string, message: string) {
    super(message);
  }
}

interface Envelope<T> {
  success: boolean;
  data: T;
  message: string;
  code: string | null;
}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const token = await accessToken();
  const response = await fetch(`${config.apiBaseUrl}${path}`, {
    method,
    headers: {
      ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  const envelope = (await response.json().catch(() => null)) as Envelope<T> | null;
  if (!response.ok || !envelope?.success) {
    throw new ApiError(
      response.status,
      envelope?.code ?? `HTTP_${response.status}`,
      envelope?.message ?? 'Không gọi được máy chủ.',
    );
  }
  return envelope.data;
}

/** Gọi API của P1, P2, P4 qua gateway; trả về phần data, lỗi ném ApiError. Không gọi fetch ở chỗ khác. */
export const api = {
  get: <T>(path: string) => request<T>('GET', path),
  post: <T>(path: string, body?: unknown) => request<T>('POST', path, body ?? {}),
  put: <T>(path: string, body?: unknown) => request<T>('PUT', path, body ?? {}),
  delete: <T>(path: string) => request<T>('DELETE', path),
};
