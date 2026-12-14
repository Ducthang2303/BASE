/**
 * Bài tổng hợp kết quả sự kiện (Figma 797:5240 "Chi tiết bài tổng hợp sự kiện", cho Bạn đọc và Người dùng DNNVV).
 * Dùng ở /su-kien/tong-hop/[slug]; sự kiện trỏ tới bài qua EventItem.reportSlug (nút "Kết quả sự kiện").
 * ponytail: dữ liệu mẫu lưu cứng, chỉ bài hội nghị thuế – hải quan có nội dung theo Figma; 3 bài "tổng hợp khác"
 * dùng nội dung mẫu chung. Khi có API thay thân getReport/getReports, giữ nguyên kiểu EventReport.
 */

import type { EventDocument } from '@/core/services/public-events'

/** Màu ảnh giữ chỗ (Figma: các ô gradient khác màu). */
export type ThumbTone = 'blue' | 'green' | 'sky' | 'navy'

export type EventReport = {
  slug: string
  title: string
  topic: string
  /** DD/MM/YYYY */
  publishedAt: string
  editor: string
  views: number
  /** Đoạn tóm tắt in đậm dưới tiêu đề. */
  lead: string
  thumb: ThumbTone
  /** Sự kiện được tổng hợp (khối "Sự kiện: ..." + nút "Xem sự kiện"). */
  eventSlug?: string
  stats?: { registered: number; attended: number; questions: number; proposals: number }
  mainContent: string[]
  results: string[]
  gallery: ThumbTone[]
  documents: EventDocument[]
}

const REPORTS: EventReport[] = [
  {
    slug: 'ket-qua-hoi-nghi-doi-thoai-thue-hai-quan-cho-dnnvv',
    title: 'Kết quả Hội nghị đối thoại tháo gỡ khó khăn về thuế, hải quan cho DNNVV',
    topic: 'Chính sách – pháp luật',
    publishedAt: '02/12/2026',
    editor: 'Lê Thu Hà',
    views: 1204,
    lead: '142 doanh nghiệp tham dự, 36 câu hỏi được giải đáp trực tiếp; 9 kiến nghị đã chuyển cơ quan chức năng xử lý và sẽ công bố kết quả trên Cổng.',
    thumb: 'blue',
    eventSlug: 'hoi-nghi-doi-thoai-thao-go-kho-khan-ve-thue-hai-quan',
    stats: { registered: 168, attended: 142, questions: 36, proposals: 9 },
    mainContent: [
      'Cơ quan thuế giải đáp vướng mắc về hoàn thuế giá trị gia tăng, hoá đơn điện tử và kê khai thuế cho hộ kinh doanh chuyển lên doanh nghiệp.',
      'Cơ quan hải quan hướng dẫn thủ tục kiểm tra chuyên ngành, chia sẻ quy trình thông quan ưu tiên cho doanh nghiệp tuân thủ tốt.',
    ],
    results: [
      'Rút ngắn thời gian giải quyết hồ sơ hoàn thuế cho DNNVV có rủi ro thấp.',
      '9 kiến nghị được chuyển các đơn vị chức năng; kết quả xử lý sẽ đăng trên Cổng trong 30 ngày.',
      'Mức độ hài lòng trung bình của doanh nghiệp: 4,5/5.',
    ],
    gallery: ['blue', 'green', 'sky', 'navy'],
    documents: [
      { name: 'Bao_cao_tong_hop_hoi_nghi.pdf', size: '1,1 MB', href: '#' },
      { name: 'Tong_hop_cau_hoi_va_tra_loi.xlsx', size: '86 KB', href: '#' },
    ],
  },
  ...[
    { title: 'Hơn 90 doanh nghiệp được hướng dẫn bán hàng xuyên biên giới', topic: 'Kết nối thị trường', publishedAt: '20/10/2026', thumb: 'green' as const },
    { title: 'Tín dụng xanh: cơ hội và điều kiện tiếp cận cho DNNVV', topic: 'Tài chính – tín dụng', publishedAt: '10/09/2026', thumb: 'sky' as const },
    { title: 'Phụ nữ khởi nghiệp: chia sẻ từ các nữ doanh nhân', topic: 'Khởi nghiệp', publishedAt: '28/08/2026', thumb: 'navy' as const },
  ].map(
    (r, i): EventReport => ({
      ...r,
      slug: ['ho-tro-ban-hang-xuyen-bien-gioi', 'tin-dung-xanh-cho-dnnvv', 'phu-nu-khoi-nghiep-chia-se'][i],
      editor: 'Ban biên tập Cổng',
      views: [865, 640, 512][i],
      lead: `${r.title}. Bài tổng hợp nội dung chính, kết quả và tài liệu của sự kiện.`,
      mainContent: ['Nội dung tổng hợp sẽ do biên tập viên cập nhật trên hệ thống quản trị nội dung.'],
      results: ['Kết quả và cam kết của ban tổ chức được cập nhật sau sự kiện.'],
      gallery: ['blue', 'green', 'sky', 'navy'],
      documents: [],
    }),
  ),
]

export async function getReports(): Promise<EventReport[]> {
  return REPORTS
}

export async function getReport(slug: string): Promise<EventReport | undefined> {
  return REPORTS.find((r) => r.slug === slug)
}
