import type { UseQueryResult } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { ApiError } from './api';

/** Hiển thị một query: đang tải / lỗi (kèm mã lỗi backend) / dữ liệu. */
export function QueryView<T>({ query, render }: { query: UseQueryResult<T>; render: (data: T) => ReactNode }) {
  if (query.isPending) return <p className="text-slate-500">Đang tải…</p>;
  if (query.isError) {
    return (
      <p className="text-red-700">
        {query.error.message}
        {query.error instanceof ApiError && <span className="ml-2 font-mono text-xs">({query.error.code})</span>}
      </p>
    );
  }
  return <>{render(query.data)}</>;
}
