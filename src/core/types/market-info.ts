/** Kiểu dữ liệu trang "Thông tin thị trường, ngành hàng" (services/market-info). */

import type { MarketIconName } from '@/features/market-info/MarketIcons'

export type MarketTile = { label: string; icon: MarketIconName }

export type MarketInfo = {
  featured: { id: string; title: string; org: string; date: string }[]
  suppliers: { id: string; name: string; initials: string; color: string }[]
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
