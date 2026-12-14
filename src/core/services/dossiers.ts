/**
 * Dữ liệu MẪU cho trang "Hồ sơ của tôi" (theo Figma "Tra cứu hồ sơ của tôi" và "Chi tiết hồ sơ").
 * Chưa có đăng nhập và API: khi có, thay phần thân hai hàm bằng lời gọi API, giữ nguyên kiểu trả về.
 */

import type { Dossier, DossierDetail } from '@/core/types/dossier'
import { procedureDetails } from '@/core/services/procedures'

const procedure = {
  procedureTitle:
    'Hỗ trợ tư vấn, công nghệ, phát triển nguồn nhân lực, khởi nghiệp sáng tạo và liên kết chuỗi giá trị',
  procedureSlug: procedureDetails[0].slug,
  audience: 'Doanh nghiệp nhỏ và vừa',
  submitter: 'Người đại diện DN',
  createdAt: '17/11/2026',
}

export async function getDossiers(): Promise<Dossier[]> {
  return [
    { ...procedure, code: 'HT-2026-000131', sentAt: '', status: 'draft' },
    { ...procedure, code: 'HT-2026-000132', sentAt: '19/11/2026', status: 'pending' },
    { ...procedure, code: 'HT-2026-000133', sentAt: '18/11/2026', status: 'supplement' },
    { ...procedure, code: 'HT-2026-000134', sentAt: '17/11/2026', status: 'received' },
  ]
}

/** Nội dung mẫu dùng chung cho mọi hồ sơ. */
export const dossierDetail: DossierDetail = {
  method: 'Nộp hồ sơ trực tuyến',
  applicant: [
    { label: 'Họ tên', value: 'Nguyễn Văn An' },
    { label: 'Số điện thoại', value: 'Thông tin kê khai' },
    { label: 'CCCD', value: 'Thông tin kê khai' },
    { label: 'Địa chỉ', value: 'Thông tin kê khai' },
  ],
  business: [
    { label: 'Tên hộ', value: 'Công ty Minh An (minh họa)' },
    { label: 'Mã số thuế', value: 'Thông tin kê khai' },
    { label: 'Nội dung', value: 'Tư vấn, hướng dẫn chuyển đổi thành doanh nghiệp' },
    { label: 'Liên hệ', value: 'Thông tin kê khai' },
  ],
  documents: [
    { name: 'Bản sao hợp lệ Giấy đăng ký kinh doanh của doanh nghiệp', file: 'Giay_DKKD.pdf' },
    { name: 'Bản sao hợp lệ tài liệu minh chứng hỗ trợ DNNVV', file: 'Giay_MST.pdf' },
    {
      name: 'Bản sao hợp lệ chứng từ nộp lệ phí môn bài, các loại thuế và khoản nộp ngân sách nhà nước khác (nếu có); tờ khai thuế trong thời hạn 01 năm trước khi chuyển đổi',
      hint: '(nếu có)',
      file: 'Chung_tu_thue.pdf',
    },
  ],
}
