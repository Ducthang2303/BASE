/** Kiểu dữ liệu trang "Thông tin thị trường, ngành hàng" (services/market-info). */

import type { MarketIconName } from '@/features/market-info/MarketIcons'

export type MarketTile = { label: string; icon: MarketIconName }

/** Một báo cáo ngành trong trang "Báo cáo ngành"; `date` dạng DD/MM/YYYY. */
export type IndustryReport = {
  id: string
  title: string
  /** Tên nhà cung cấp phát hành. */
  org: string
  date: string
  /** Lĩnh vực nghiên cứu (một trong `IndustryReports.fields`). */
  field: string
  /** true: báo cáo miễn phí; false: phải trả phí. */
  free: boolean
  views: number
  downloads: number
  tone: 'blue' | 'green' | 'red' | 'orange' | 'indigo' | 'teal'
}

/** Dữ liệu trang "Báo cáo ngành" (services/market-info `getIndustryReports`). */
export type IndustryReports = {
  /** Danh sách lĩnh vực nghiên cứu theo thứ tự hiển thị ở cột "Tìm nhanh". */
  fields: string[]
  suppliers: string[]
  reports: IndustryReport[]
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

/** Trang chi tiết ấn phẩm (services/market-info `getPublication`). */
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
