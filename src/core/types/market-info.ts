/** Kiểu dữ liệu trang "Thông tin thị trường, ngành hàng" (services/market-info). */

import type { MarketIconName } from '@/features/market-info/MarketIcons'

export type MarketTile = { label: string; icon: MarketIconName }

/** Ấn phẩm của nhà cung cấp (bảng "Ấn phẩm của nhà cung cấp"); `date` dạng DD/MM/YYYY. */
export type SupplierPublication = {
  id: string
  /** Đuôi URL trang chi tiết ấn phẩm, sinh từ tiêu đề (slugify). */
  slug: string
  title: string
  date: string
  tone: 'blue' | 'green' | 'red' | 'orange' | 'indigo'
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
