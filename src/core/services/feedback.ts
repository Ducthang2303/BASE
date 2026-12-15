/**
 * Dữ liệu MẪU trang "Phản ánh, kiến nghị" (theo Figma). Chưa có API: khi có, thay bằng lời gọi api,
 * giữ nguyên kiểu trả về.
 */

import type { FeedbackItem, FeedbackStat, FeedbackStatus } from '@/core/types/feedback'

export const PUBLIC_STATS: FeedbackStat[] = [
  { label: 'Tổng số phản ánh', value: '1.248', tone: 'ink' },
  { label: 'Đã tiếp nhận', value: '1.102', tone: 'blue' },
  { label: 'Đang xử lý', value: '86', tone: 'purple' },
  { label: 'Đã trả lời', value: '964', tone: 'green' },
]

export const PROCESS_STEPS = [
  { title: 'Gửi phản ánh', note: 'Doanh nghiệp, tư vấn viên gửi kèm tệp đính kèm' },
  { title: 'Tiếp nhận, phân loại', note: 'Quản trị hệ thống tiếp nhận hoặc từ chối, phân loại lĩnh vực' },
  { title: 'Xử lý, cập nhật trạng thái', note: 'Cơ quan chức năng xử lý, cập nhật kết quả' },
  { title: 'Trả lời và đóng phản ánh', note: 'Doanh nghiệp nhận thông báo và đánh giá chất lượng' },
]

export const FEEDBACK_SUPPORT_LINKS = [
  { href: '/huong-dan-su-dung', label: 'Hướng dẫn gửi phản ánh, kiến nghị' },
  { href: '/hoi-dap', label: 'Câu hỏi thường gặp (FAQ)' },
  { href: '/van-ban-phap-luat', label: 'Văn bản quy định về tiếp nhận phản ánh' },
  { href: '/lien-he', label: 'Liên hệ bộ phận hỗ trợ' },
]

export const FEEDBACK_STATUS_LABELS: Record<FeedbackStatus, string> = {
  pending: 'Chờ tiếp nhận',
  processing: 'Đang xử lý',
  done: 'Đã xử lý',
  rejected: 'Từ chối',
}

const AGENCY = 'Cục Phát triển doanh nghiệp tư nhân và KTTT'

type Row = [code: string, date: string, status: FeedbackStatus, title: string, content: string]

// Ba dòng đầu theo Figma; phần còn lại để đủ số đếm của thiết kế (2 chờ, 3 đang xử lý, 6 đã xử lý, 1 từ chối).
const ROWS: Row[] = [
  ['PA-2026-00128', '05/12/2026', 'pending', 'Đề nghị hướng dẫn thủ tục hoàn thuế giá trị gia tăng cho doanh nghiệp nhỏ', 'Doanh nghiệp đã nộp hồ sơ hoàn thuế từ tháng 10/2026 nhưng chưa nhận được phản hồi. Đề nghị cơ quan hướng dẫn các bước bổ sung hồ sơ.'],
  ['PA-2026-00097', '20/11/2026', 'processing', 'Kiến nghị kéo dài thời hạn đăng ký chương trình hỗ trợ chuyển đổi số', 'Nhiều doanh nghiệp tại địa phương chưa kịp chuẩn bị hồ sơ do thời hạn đăng ký ngắn. Đề nghị gia hạn thêm 30 ngày.'],
  ['PA-2026-00063', '02/11/2026', 'done', 'Phản ánh lỗi khi cập nhật hồ sơ doanh nghiệp trên Cổng', 'Không tải được ảnh đại diện doanh nghiệp định dạng PNG.'],
  ['PA-2026-00058', '28/10/2026', 'pending', 'Đề nghị công bố lịch tập huấn kế toán cho hộ kinh doanh chuyển đổi', 'Đề nghị công bố sớm lịch tập huấn quý I/2027 để doanh nghiệp bố trí nhân sự.'],
  ['PA-2026-00052', '21/10/2026', 'processing', 'Kiến nghị đơn giản hoá hồ sơ đề nghị hỗ trợ tư vấn', 'Một số giấy tờ đã có trên cơ sở dữ liệu quốc gia vẫn phải nộp lại.'],
  ['PA-2026-00047', '14/10/2026', 'processing', 'Hỏi về điều kiện được miễn lệ phí môn bài', 'Doanh nghiệp chuyển đổi từ hộ kinh doanh cần xác nhận thời gian được miễn.'],
  ['PA-2026-00041', '02/10/2026', 'done', 'Đề nghị hỗ trợ kết nối nhà cung cấp nguyên liệu trong nước', 'Doanh nghiệp cần danh sách nhà cung cấp bao bì đạt chuẩn.'],
  ['PA-2026-00036', '25/09/2026', 'done', 'Phản ánh chậm trả kết quả đăng ký thay đổi địa chỉ', 'Hồ sơ quá hạn 5 ngày làm việc chưa có kết quả.'],
  ['PA-2026-00029', '12/09/2026', 'done', 'Đề nghị bổ sung mẫu tờ khai trên Cổng thông tin', 'Chưa có mẫu tờ khai đề nghị hỗ trợ công nghệ để tải về.'],
  ['PA-2026-00022', '30/08/2026', 'done', 'Hỏi về chương trình xúc tiến thương mại năm 2027', 'Đề nghị cung cấp kế hoạch và điều kiện đăng ký tham gia.'],
  ['PA-2026-00015', '18/08/2026', 'done', 'Kiến nghị mở thêm lớp đào tạo trực tuyến về thương mại điện tử', 'Doanh nghiệp ở xa khó tham dự lớp trực tiếp.'],
  ['PA-2026-00009', '05/08/2026', 'rejected', 'Đề nghị hỗ trợ vay vốn không lãi suất', 'Nội dung không thuộc phạm vi tiếp nhận của Cổng thông tin.'],
]

/** Phản ánh mẫu của tài khoản đang đăng nhập, mới nhất trước. */
export async function getMyFeedback(): Promise<FeedbackItem[]> {
  return ROWS.map(([code, date, status, title, content]) => ({
    code,
    date,
    status,
    title,
    content,
    ...(code === 'PA-2026-00063' && {
      isNew: true,
      reply: { by: AGENCY, date: '08/11/2026', text: 'Cổng đã khắc phục lỗi tải ảnh định dạng PNG từ ngày 05/11/2026. Doanh nghiệp vui lòng thử lại.' },
    }),
    ...(code === 'PA-2026-00041' && {
      isNew: true,
      reply: { by: AGENCY, date: '10/10/2026', text: 'Danh sách nhà cung cấp đã được gửi tới email của doanh nghiệp.' },
    }),
  }))
}
