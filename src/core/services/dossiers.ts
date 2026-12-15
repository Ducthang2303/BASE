/**
 * Dữ liệu MẪU cho trang "Hồ sơ của tôi" (theo Figma "Tra cứu hồ sơ của tôi" và "Chi tiết hồ sơ").
 * Chưa có đăng nhập và API: khi có, thay phần thân hai hàm bằng lời gọi API, giữ nguyên kiểu trả về.
 */

import type { Dossier, DossierDetail, DossierEvent, DossierStatus } from '@/core/types/dossier'
import { procedureDetails } from '@/core/services/procedures'

const procedure = {
  procedureTitle:
    'Hỗ trợ tư vấn, công nghệ, phát triển nguồn nhân lực, khởi nghiệp sáng tạo và liên kết chuỗi giá trị',
  procedureSlug: procedureDetails[0].slug,
  audience: 'Doanh nghiệp nhỏ và vừa',
  submitter: 'Người đại diện DN',
  createdAt: '17/11/2026',
}

/**
 * Mốc xử lý mẫu theo khung Figma "Tiến trình": ba mốc đầu giống nhau, mốc cuối theo trạng thái.
 * Ngày lấy theo ngày gửi để không lệch với dòng "Ngày gửi" (Figma vẽ 19/11 cho hồ sơ gửi 18/11).
 */
function sampleTimeline(sentAt: string, status: DossierStatus): DossierEvent[] {
  if (status === 'draft') return []
  const events: DossierEvent[] = [
    { at: `${sentAt} 08:10`, title: 'Hồ sơ đã gửi', note: 'Người dùng gửi hồ sơ qua Cổng thông tin.' },
    { at: `${sentAt} 08:11`, title: 'Hệ thống ghi nhận', note: 'Ghi nhận hồ sơ, chuyển đến bộ phận tiếp nhận.' },
    { at: `${sentAt} 09:35`, title: 'Chờ tiếp nhận', note: 'Hồ sơ chờ cán bộ xem xét.' },
  ]
  if (status === 'supplement') {
    events.push({ at: `${sentAt} 10:12`, title: 'Yêu cầu bổ sung', note: 'Đề nghị bổ sung tài liệu minh chứng hỗ trợ DNNVV.' })
  }
  if (status === 'received') {
    events.push({ at: `${sentAt} 10:12`, title: 'Đã tiếp nhận', note: 'Hồ sơ đã được cơ quan tiếp nhận.' })
  }
  return events
}

export async function getDossiers(): Promise<Dossier[]> {
  const rows: [code: string, sentAt: string, status: DossierStatus][] = [
    ['HT-2026-000131', '', 'draft'],
    ['HT-2026-000132', '19/11/2026', 'pending'],
    ['HT-2026-000133', '18/11/2026', 'supplement'],
    ['HT-2026-000134', '17/11/2026', 'received'],
  ]
  return rows.map(([code, sentAt, status]) => ({
    ...procedure,
    code,
    sentAt,
    status,
    timeline: sampleTimeline(sentAt, status),
  }))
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
  supplement: {
    note: 'Đề nghị bổ sung tài liệu chứng minh nội dung hỗ trợ đã chọn theo yêu cầu của cán bộ. Không yêu cầu kê khai lại thông tin đã hợp lệ.',
    documents: [
      {
        id: 'giai-thuong',
        name: 'Giấy chứng nhận giải thưởng cấp quốc gia hoặc quốc tế về khởi nghiệp sáng tạo, sản phẩm hoặc dự án đổi mới sáng tạo',
        hint: 'Theo trường hợp; thời gian không quá 5 năm',
      },
      {
        id: 'hop-dong',
        name: 'Hợp đồng mua, bán sản phẩm, dịch vụ hoặc hợp đồng hợp tác, liên kết với doanh nghiệp đầu chuỗi',
        hint: 'Trường hợp đã có hợp đồng; ít nhất một hợp đồng',
      },
    ],
  },
}
