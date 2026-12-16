'use client'

/**
 * true khi thiết bị dùng cảm ứng làm cách trỏ chính (điện thoại, máy tính bảng, WebView của app),
 * theo media query `(pointer: coarse)`; tự cập nhật khi đổi (vd cắm chuột vào máy tính bảng).
 * Dùng khi control phải chạy khác trên cảm ứng: chữ ô nhập 16px (iOS tự phóng to nếu nhỏ hơn),
 * bộ chọn ngày của hệ điều hành, bỏ tooltip (iOS coi lần chạm đầu là "rê chuột" và nuốt cú bấm).
 *
 * Trên server luôn trả false (không biết thiết bị) → lần render đầu giống bản máy tính, đổi ngay
 * sau khi hydrate. Không dùng để render khác nội dung chính (SEO), chỉ cho cách tương tác.
 */
import { useSyncExternalStore } from 'react'

const QUERY = '(pointer: coarse)'

function subscribe(onChange: () => void) {
  const mql = window.matchMedia(QUERY)
  mql.addEventListener('change', onChange)
  return () => mql.removeEventListener('change', onChange)
}

export function useIsTouch(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false,
  )
}
