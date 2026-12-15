/** Kiểu dữ liệu trang "Thông tin thị trường, ngành hàng" (services/market-info). */

import type { MarketIconName } from '@/features/market-info/MarketIcons'

export type MarketTile = { label: string; icon: MarketIconName }

/** Hai trang danh sách báo cáo dùng chung một giao diện: Báo cáo ngành và Báo cáo thị trường. */
export type ReportKind = 'nganh' | 'thi-truong'

/** Cấu hình riêng từng loại báo cáo (chữ, lĩnh vực mặc định); xem REPORT_CONFIG ở services/market-info. */
export type ReportConfig = {
  /** Đường dẫn trang danh sách; chi tiết là `<path>/<slug>`. */
  path: string
  title: string
  resultTitle: string
  searchHint: string
  /** Tiêu đề bảng lọc điện thoại ở tab Tìm nhanh. */
  quickSheetTitle: string
  /** Lĩnh vực chọn sẵn và coi là "tất cả" (Báo cáo thị trường: "Thị trường"); null: không chọn sẵn. */
  allField: string | null
  /** Nhà cung cấp chọn sẵn và coi là "tất cả"; null: không chọn sẵn. */
  allSupplier: string | null
  /** Có thì tab Tìm nhanh trên điện thoại hiện nhóm nút chọn nhanh các lĩnh vực này thay cho danh sách chọn. */
  popularFields: string[] | null
}

/** Một báo cáo trong trang danh sách (ngành / thị trường); `date` dạng DD/MM/YYYY. */
export type ReportItem = {
  id: string
  /** Đuôi URL trang chi tiết, sinh từ tiêu đề (slugify). */
  slug: string
  title: string
  /** Tên nhà cung cấp phát hành. */
  org: string
  date: string
  /** Lĩnh vực nghiên cứu (một trong `ReportList.fields`). */
  field: string
  /** true: báo cáo miễn phí; false: phải trả phí. */
  free: boolean
  views: number
  downloads: number
  tone: 'blue' | 'green' | 'red' | 'orange' | 'indigo' | 'teal'
  /** Dung lượng tệp PDF, vd "4,2 MB". */
  size: string
  /** Chữ in trên ảnh bìa ở trang chi tiết. */
  coverLabel: string
  /** Mỗi phần tử là một đoạn mô tả. */
  description: string[]
}

/** Dữ liệu trang danh sách báo cáo (services/market-info `getReportList`). */
export type ReportList = {
  /** Danh sách lĩnh vực nghiên cứu theo thứ tự hiển thị ở cột "Tìm nhanh". */
  fields: string[]
  suppliers: string[]
  reports: ReportItem[]
}

/** Ấn phẩm của nhà cung cấp (bảng "Ấn phẩm của nhà cung cấp"); `date` dạng DD/MM/YYYY. */
export type SupplierPublication = {
  id: string
  /** Đuôi URL trang chi tiết ấn phẩm, sinh từ tiêu đề (slugify). */
  slug: string
  title: string
  date: string
  tone: 'blue' | 'green' | 'red' | 'orange' | 'indigo'
}

/** Liên kết ngắn tới một ấn phẩm khác (khối "Cùng nhà cung cấp", "Cùng lĩnh vực"). */
export type PublicationRef = { title: string; date: string; org: string; href: string }

/** Trang chi tiết ấn phẩm / báo cáo (services/market-info `getPublication`, `getReport`). */
export type PublicationDetail = {
  supplier: { slug: string; name: string }
  /** Tiêu đề đầy đủ ở trang chi tiết (có thể dài hơn tiêu đề trong danh sách, vd thêm "– Quyển 2"). */
  title: string
  date: string
  category: string
  views: number
  downloads: number
  /** Dung lượng tệp PDF, vd "4,2 MB". */
  size: string
  /** Mỗi phần tử là một đoạn mô tả. */
  description: string[]
  /** Chữ in trên ảnh bìa. */
  coverLabel: string
  /** Màu ảnh bìa. */
  tone: 'blue' | 'green' | 'red' | 'orange' | 'indigo' | 'teal'
  sameSupplier: PublicationRef[]
  sameField: PublicationRef[]
}

/** Trang chi tiết nhà cung cấp (services/market-info `getSupplier`). */
export type SupplierDetail = {
  slug: string
  name: string
  initials: string
  color: string
  /** Nhãn dưới tên: "Doanh nghiệp" hoặc "Tổ chức". */
  kind: string
  address: string
  phone: string
  email: string
  website: string
  /** Mỗi phần tử là một đoạn văn. */
  intro: string[]
  publications: SupplierPublication[]
}

export type MarketInfo = {
  featured: { id: string; title: string; org: string; date: string }[]
  /** `slug` là đuôi URL trang chi tiết, sinh từ tên (slugify). */
  suppliers: { id: string; slug: string; name: string; initials: string; color: string }[]
  industries: MarketTile[]
  markets: MarketTile[]
  latest: {
    id: string
    title: string
    org: string
    date: string
    views: number
    downloads: number
    tone: 'blue' | 'green' | 'red' | 'orange'
  }[]
}
