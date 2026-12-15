/**
 * Dữ liệu MẪU hai màn Quản trị hệ thống "Tiếp nhận phản ánh" và "Chi tiết, xử lý phản ánh" (theo Figma).
 * Chưa có API: khi có, thay thân hai hàm bằng lời gọi api, giữ nguyên kiểu trả về.
 */

import type { AdminFeedback, AdminFeedbackStatus } from '@/core/types/feedback'

export const ADMIN_STATUS_LABELS: Record<AdminFeedbackStatus, string> = {
  pending: 'Chờ tiếp nhận',
  received: 'Đã tiếp nhận',
  processing: 'Đang xử lý',
  done: 'Đã xử lý',
  rejected: 'Từ chối tiếp nhận',
}

/** Số trên ô thống kê theo Figma (lớn hơn số dòng mẫu); "Chờ tiếp nhận" đếm theo danh sách để khớp thao tác. */
export const ADMIN_TOTALS = { all: 1047, received: 42, processing: 15, done: 960, rejected: 12 }

/** "Hôm nay" của dữ liệu mẫu, dùng để tô đỏ hạn đã quá như Figma. */
export const DEMO_TODAY = '06/12/2026'

export const FEEDBACK_FIELDS = ['Thuế, phí, lệ phí', 'Chính sách hỗ trợ', 'Thủ tục hành chính', 'Hỗ trợ kỹ thuật Cổng']
export const FEEDBACK_AGENCIES = ['Cục Phát triển doanh nghiệp tư nhân và KTTT', 'Cục Thuế', 'Trung tâm Công nghệ thông tin']

type Row = [code: string, title: string, company: string, field: string, sent: string, deadline: string]

// Năm dòng đầu theo Figma, còn lại thêm cho đủ 18 phản ánh chờ tiếp nhận (4 trang).
const ROWS: Row[] = [
  ['PA-2026-00128', 'Đề nghị hướng dẫn thủ tục hoàn thuế giá trị gia tăng', 'Công ty CP Công nghệ An Phú', FEEDBACK_FIELDS[0], '05/12/2026', '08/12/2026'],
  ['PA-2026-00127', 'Phản ánh chậm giải ngân hỗ trợ đào tạo nghề', 'Công ty TNHH Dệt may Hồng Hà', FEEDBACK_FIELDS[1], '05/12/2026', '08/12/2026'],
  ['PA-2026-00125', 'Kiến nghị đơn giản hoá hồ sơ đăng ký chương trình kết nối', 'Công ty CP Nông sản Việt Xanh', FEEDBACK_FIELDS[2], '04/12/2026', '07/12/2026'],
  ['PA-2026-00121', 'Đề nghị cập nhật danh mục ngành nghề trên Cổng', 'Công ty TNHH Giải pháp số Sao Mai', FEEDBACK_FIELDS[3], '03/12/2026', '06/12/2026'],
  ['PA-2026-00118', 'Phản ánh lỗi tải hồ sơ năng lực nhà cung cấp', 'Công ty TNHH Cơ khí Tân Tiến', FEEDBACK_FIELDS[3], '02/12/2026', '05/12/2026'],
  ...Array.from({ length: 13 }, (_, i): Row => {
    const titles = ['Hỏi về điều kiện miễn lệ phí môn bài', 'Đề nghị hỗ trợ tư vấn chuyển đổi số', 'Phản ánh chậm trả kết quả thủ tục', 'Kiến nghị bổ sung biểu mẫu trên Cổng']
    const companies = ['Công ty TNHH Vận tải Bình Minh', 'Công ty CP Dược liệu Tây Bắc', 'Công ty TNHH Du lịch Biển Xanh', 'Công ty CP Xây dựng Đại Phát']
    const day = String(10 - Math.floor(i / 2)).padStart(2, '0')
    const due = String(13 - Math.floor(i / 2)).padStart(2, '0')
    return [`PA-2026-00${117 - i * 2}`, titles[i % 4], companies[i % 4], FEEDBACK_FIELDS[i % 4], `${day}/11/2026`, `${due}/12/2026`]
  }),
]

export async function getAdminFeedbacks(): Promise<AdminFeedback[]> {
  return ROWS.map(([code, title, company, field, sentDate, deadline], i) => ({
    code,
    title,
    company,
    field,
    sentDate,
    sentTime: '09:42',
    deadline,
    status: 'pending',
    agency: FEEDBACK_AGENCIES[i % FEEDBACK_AGENCIES.length],
    sender: 'Nguyễn Minh An',
    email: 'an.nguyen@anphu.example.vn',
    phone: '09xx xxx xxx',
    address: 'Số 18, đường Duy Tân, Cầu Giấy, Hà Nội',
    content:
      'Doanh nghiệp đã nộp hồ sơ hoàn thuế từ tháng 10/2026 nhưng chưa nhận được phản hồi. Đề nghị cơ quan hướng dẫn các bước bổ sung hồ sơ và thời hạn giải quyết.',
    attachment: { name: 'Bien-ban-lam-viec-voi-co-quan-thue.pdf', size: '820 KB' },
  }))
}

export async function getAdminFeedback(code: string) {
  return (await getAdminFeedbacks()).find((f) => f.code.toLowerCase() === code.toLowerCase())
}
