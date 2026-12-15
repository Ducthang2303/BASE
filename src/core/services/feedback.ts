/**
 * Dữ liệu MẪU trang "Phản ánh, kiến nghị" (theo Figma). Chưa có API: khi có, thay bằng lời gọi api,
 * giữ nguyên kiểu trả về.
 */

import type { FeedbackStat } from '@/core/types/feedback'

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
