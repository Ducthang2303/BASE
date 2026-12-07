import type { AxiosError, AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import axios from 'axios';
import { env } from '@/config/env';
import { ACCESS_TOKEN_KEY } from '@/shared/utils/constants';
import { ERROR_MESSAGES, HTTP_STATUS, REQUEST_TIMEOUT } from './constants';

// Base API Response Interface
export interface ApiResponse<T = unknown> {
  succeeded: boolean;
  data: T;
  message?: string;
  errors?: string[];
}

// API Error Interface
export interface ApiError {
  message: string;
  status?: number;
  errors?: string[];
}

const isBrowser = typeof window !== 'undefined';

class AxiosClient {
  private instance: AxiosInstance;

  constructor() {
    // Không đọc localStorage ở đây: constructor cũng chạy trên server (SSR).
    this.instance = axios.create({
      baseURL: env.API_BASE_URL,
      timeout: REQUEST_TIMEOUT,
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      // ASP.NET Core expects repeated params (key=v1&key=v2), not bracket notation (key[]=v1)
      paramsSerializer: (params) => {
        const parts: string[] = [];
        for (const [key, value] of Object.entries(params)) {
          if (value === undefined || value === null) continue;
          const values = Array.isArray(value) ? value : [value];
          values.forEach((v) => parts.push(`${encodeURIComponent(key)}=${encodeURIComponent(String(v))}`));
        }
        return parts.join('&');
      },
    });

    this.setupInterceptors();
  }

  private setupInterceptors(): void {
    this.instance.interceptors.request.use((config) => {
      // Token chỉ gắn ở client
      if (isBrowser) {
        const token = window.localStorage.getItem(ACCESS_TOKEN_KEY);
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
      }
      return config;
    });

    this.instance.interceptors.response.use(
      (response: AxiosResponse) => response,
      (error: AxiosError) => this.handleError(error),
    );
  }

  private handleError(error: AxiosError): Promise<never> {
    const apiError: ApiError = { message: ERROR_MESSAGES.UNKNOWN_ERROR };

    if (error.response) {
      const { status, data } = error.response;
      apiError.status = status;

      switch (status) {
        case HTTP_STATUS.BAD_REQUEST:
          apiError.message = (data as { message?: string })?.message || 'Dữ liệu không hợp lệ';
          apiError.errors = (data as { errors?: string[] })?.errors;
          break;
        case HTTP_STATUS.UNAUTHORIZED:
          apiError.message = ERROR_MESSAGES.UNAUTHORIZED;
          break;
        case HTTP_STATUS.FORBIDDEN:
          apiError.message = ERROR_MESSAGES.FORBIDDEN;
          break;
        case HTTP_STATUS.NOT_FOUND:
          apiError.message = ERROR_MESSAGES.NOT_FOUND;
          break;
        case HTTP_STATUS.INTERNAL_SERVER_ERROR:
          apiError.message = ERROR_MESSAGES.SERVER_ERROR;
          break;
        default:
          apiError.message = (data as { message?: string })?.message || ERROR_MESSAGES.UNKNOWN_ERROR;
      }
    } else if (error.code === 'ECONNABORTED') {
      apiError.message = ERROR_MESSAGES.TIMEOUT_ERROR;
    } else if (error.request) {
      apiError.message = ERROR_MESSAGES.NETWORK_ERROR;
    }

    if (env.isDevelopment) {
      console.error('❌ API Error:', apiError);
    }

    return Promise.reject(apiError);
  }

  // HTTP Methods
  public get<T = unknown>(url: string, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    return this.instance.get(url, config).then((response) => response.data);
  }

  public post<T = unknown>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    return this.instance.post(url, data, config).then((response) => response.data);
  }

  // Get raw axios instance for advanced usage
  public getInstance(): AxiosInstance {
    return this.instance;
  }
}

// Export singleton instance
export const axiosClient = new AxiosClient();
export default axiosClient;
