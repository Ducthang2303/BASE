/** Tên và nhãn màu của trạng thái hồ sơ, dùng cho bảng và hộp chi tiết. */

import type { DossierStatus } from '@/core/types/dossier'

export const STATUS_LABELS: Record<DossierStatus, string> = {
  draft: 'Nháp',
  pending: 'Chờ tiếp nhận',
  supplement: 'Cần bổ sung',
  received: 'Đã tiếp nhận',
}

/** Trang bổ sung tài liệu của một hồ sơ; mã viết thường theo quy ước URL. */
export const supplementHref = (code: string) => `/ho-so-cua-toi/${code.toLowerCase()}/bo-sung-tai-lieu`

export function StatusPill({ status }: { status: DossierStatus }) {
  return <span className={`dossier-pill is-${status}`}>{STATUS_LABELS[status]}</span>
}
