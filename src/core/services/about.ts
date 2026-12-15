/**
 * Nội dung trang Giới thiệu Cổng (/gioi-thieu) và Giới thiệu Cục (/gioi-thieu/gioi-thieu-cuc).
 * Văn bản lấy theo Figma (509:707, 766:7432); Figma ghi các phần này "cấu hình trên CMS".
 * Khi có API/CMS: thay thân các hàm get* bằng api.getDetail(...) (path khai báo trong API), giữ kiểu trả về
 * để trang không phải sửa.
 */

import type { FileItem } from '@/shared/components/ui/FileList'

export type AboutFact = { label: string; value: string }

export type AboutContact = {
  address: string
  phone: string
  email: string
  hours: string
  /** Bản ngắn cho nút "Giờ làm việc" trên điện thoại, vd "T2 – T6, 8:00 – 17:00". */
  hoursShort: string
}

export type AboutDuty = {
  /** Có thì in đậm thành dòng đầu (Figma: "Về phát triển doanh nghiệp và môi trường đầu tư kinh doanh:"). */
  title?: string
  items: string[]
}

const facts: AboutFact[] = [
  { label: 'Cơ quan chủ quản', value: 'Bộ Tài chính' },
  { label: 'Đơn vị vận hành', value: 'Cục Phát triển doanh nghiệp tư nhân và Kinh tế tập thể' },
  { label: 'Địa chỉ Cổng', value: 'business.gov.vn' },
]

// ponytail: Figma để "(Cấu hình trên CMS)"; giữ nguyên chữ giữ chỗ tới khi có CMS.
const contact: AboutContact = {
  address: '(Cấu hình trên CMS)',
  phone: '(Cấu hình trên CMS)',
  email: '(Cấu hình trên CMS)',
  hours: 'Thứ Hai – Thứ Sáu, 8:00 – 17:00',
  hoursShort: 'T2 – T6, 8:00 – 17:00',
}

// ponytail: chưa có tệp thật, href '#' (nút tải không làm gì); thay bằng link file từ CMS.
export async function getPortalAbout() {
  return {
    paragraphs: [
      'Cổng thông tin doanh nghiệp là kênh thông tin chính thống, miễn phí, giúp doanh nghiệp nhỏ và vừa tiếp cận chính sách, chương trình hỗ trợ, thông tin thị trường và mạng lưới tư vấn viên.',
      'Cổng do Cục Phát triển doanh nghiệp tư nhân và Kinh tế tập thể, Bộ Tài chính quản lý, vận hành; kết nối doanh nghiệp với cơ quan nhà nước, tổ chức hỗ trợ và đối tác trong, ngoài nước.',
    ],
    facts,
    contact,
    guides: [
      { name: 'Hướng dẫn đăng ký tài khoản doanh nghiệp.pdf', meta: 'PDF · 1,1 MB · 02/12/2026', href: '#' },
      { name: 'Hướng dẫn cập nhật hồ sơ doanh nghiệp.pdf', meta: 'PDF · 980 KB · 02/12/2026', href: '#' },
      { name: 'Hướng dẫn gửi phản ánh, kiến nghị.pdf', meta: 'PDF · 760 KB · 02/12/2026', href: '#' },
    ] satisfies FileItem[],
  }
}

export async function getAgencyAbout() {
  return {
    paragraphs: [
      'Cục Phát triển doanh nghiệp tư nhân và kinh tế tập thể là đơn vị thuộc Bộ Tài chính, giúp Bộ trưởng Bộ Tài chính thực hiện chức năng quản lý nhà nước về phát triển doanh nghiệp thuộc các thành phần kinh tế, đăng ký kinh doanh; hỗ trợ phát triển doanh nghiệp nhỏ và vừa, hộ kinh doanh, kinh tế tập thể; hỗ trợ thông tin doanh nghiệp theo quy định của pháp luật và phân công, ủy quyền của Bộ trưởng Bộ Tài chính.',
    ],
    // Trang Cục ghi "Đơn vị" và "Địa chỉ Cổng / Website" (khác nhãn trang Cổng, theo thiết kế).
    facts: [facts[0], { label: 'Đơn vị', value: facts[1].value }, { label: 'Địa chỉ Cổng / Website', value: facts[2].value }],
    contact,
    dutiesLead:
      'Thực hiện chức năng, nhiệm vụ, quyền hạn theo Quyết định số 377/QĐ-BTC ngày 26/02/2025 của Bộ trưởng Bộ Tài chính, Cục Phát triển doanh nghiệp tư nhân và kinh tế tập thể có các nhiệm vụ, quyền hạn chủ yếu sau:',
    duties: [
      {
        items: [
          'Chủ trì, phối hợp với các bộ, ngành, cơ quan liên quan xây dựng, trình cấp có thẩm quyền chiến lược, chương trình, kế hoạch, cơ chế, chính sách phát triển doanh nghiệp thuộc các thành phần kinh tế, tổ chức quản lý hộ kinh doanh và các loại hình kinh doanh khác theo quy định pháp luật.',
        ],
      },
      {
        items: [
          'Tham mưu giúp Bộ trưởng Bộ Tài chính quản lý nhà nước đối với nguồn ngân sách nhà nước, các chương trình, đề án và hoạt động hỗ trợ doanh nghiệp nhỏ và vừa, hộ kinh doanh, hợp tác xã, liên hiệp hợp tác xã theo quy định.',
        ],
      },
      {
        title: 'Về phát triển doanh nghiệp và môi trường đầu tư kinh doanh:',
        items: [
          'a) Chủ trì xây dựng, trình cấp có thẩm quyền các đề án, cơ chế, chính sách và chương trình hỗ trợ.',
          'b) Tổ chức triển khai các chương trình, đề án phát triển doanh nghiệp và các loại hình kinh doanh khác.',
        ],
      },
      {
        title: 'Về hỗ trợ phát triển doanh nghiệp nhỏ và vừa, hộ kinh doanh:',
        items: ['Chủ trì xây dựng cơ chế, chính sách, pháp luật về hỗ trợ phát triển doanh nghiệp nhỏ và vừa, hộ kinh doanh theo quy định.'],
      },
      {
        title: 'Về phát triển kinh tế tập thể:',
        items: ['Tổ chức triển khai các chính sách và chương trình hỗ trợ liên quan tới hợp tác xã, liên hiệp hợp tác xã theo phạm vi quản lý.'],
      },
      { items: ['Về quản lý đăng ký kinh doanh và hoạt động liên quan theo phân công.'] },
      { items: ['Về công tác thông tin, tổng hợp, báo cáo và các nhiệm vụ được giao.'] },
      { items: ['Các nhiệm vụ khác theo quy định và phân công của Bộ trưởng Bộ Tài chính.'] },
    ] satisfies AboutDuty[],
    attachments: [
      { name: 'Quyết định về chức năng, nhiệm vụ, quyền hạn và cơ cấu tổ chức của Cục.pdf', meta: 'PDF · 1.8 MB · Tệp minh họa', href: '#' },
      { name: 'Quy chế tổ chức và hoạt động của Cục.pdf', meta: 'PDF · 980 KB · Tệp minh họa', href: '#' },
      { name: 'Danh sách thủ tục hành chính thuộc phạm vi quản lý của Cục.pdf', meta: 'PDF · 760 KB · Tệp minh họa', href: '#' },
    ] satisfies FileItem[],
  }
}
