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

export type ApiTarget = 'p1' | 'htx';

async function request<T>(target: ApiTarget, method: string, path: string, body?: unknown): Promise<T> {
  const token = await accessToken();
  const baseUrl = target === 'htx' ? config.htxApiBaseUrl : config.apiBaseUrl;
  const response = await fetch(`${baseUrl}${path}`, {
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

/** P1 đi qua gateway; P4 gọi thẳng. Đây vẫn là nơi duy nhất trong app gọi fetch. */
export const api = {
  get: <T>(target: ApiTarget, path: string) => request<T>(target, 'GET', path),
  post: <T>(target: ApiTarget, path: string, body?: unknown) => request<T>(target, 'POST', path, body ?? {}),
  put: <T>(target: ApiTarget, path: string, body?: unknown) => request<T>(target, 'PUT', path, body ?? {}),
  delete: <T>(target: ApiTarget, path: string) => request<T>(target, 'DELETE', path),
};
