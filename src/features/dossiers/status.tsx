/** Tên và nhãn màu của trạng thái hồ sơ, dùng cho bảng và hộp chi tiết. */

import type { DossierStatus } from '@/core/types/dossier'

export const STATUS_LABELS: Record<DossierStatus, string> = {
  draft: 'Nháp',
  pending: 'Chờ tiếp nhận',
  supplement: 'Cần bổ sung',
  received: 'Đã tiếp nhận',
}

export function StatusPill({ status }: { status: DossierStatus }) {
  return <span className={`dossier-pill is-${status}`}>{STATUS_LABELS[status]}</span>
}
