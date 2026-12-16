/**
 * Root layout: khung HTML chung cho mọi trang.
 * - Khai báo metadataBase + title template (mọi page kế thừa qua buildMetadata).
 * - Nạp font Inter, globals.css, AntdRegistry (trích CSS antd khi SSR, tránh FOUC) và AntdProvider (theme, locale vi).
 * - Render Header, <main>, Footer, GlobalLoader (overlay khi đang gọi API), AppBridge (chỉ chạy trong WebView của app) và JSON-LD Organization + WebSite.
 * Server Component: KHÔNG thêm 'use client'.
 */

import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import { AntdRegistry } from '@ant-design/nextjs-registry'
import { siteConfig } from '@/core/constants/site'
import { buildMetadata } from '@/core/utils/helpers/seo-metadata'
import { organizationSchema, websiteSchema } from '@/core/utils/helpers/seo-schema'
import { AntdProvider } from '@/shared/providers/AntdProvider'
import { AppBridge } from '@/shared/providers/AppBridge'
import { JsonLd } from '@/shared/components/seo/JsonLd'
import { GlobalLoader } from '@/shared/components/ui/GlobalLoader'
import { Header } from '@/layouts/header/Header'
import { Footer } from '@/layouts/footer/Footer'
import '@/styles/globals.css'

const inter = Inter({
  subsets: ['latin', 'vietnamese'],
  variable: '--font-sans',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  ...buildMetadata(),
  title: { default: siteConfig.name, template: `%s | ${siteConfig.name}` },
}

/**
 * viewport-fit=cover: trang phủ cả vùng tai thỏ (Safari điện thoại khi xoay ngang, WebView của app)
 * và tự chừa bằng env(safe-area-inset-*) trong globals.css; nếu không, nội dung đè thanh trạng thái.
 */
export const viewport: Viewport = { viewportFit: 'cover' }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // suppressHydrationWarning: app React Native gắn class `in-app` lên <html> trước khi React hydrate
    // (để ẩn khung web ngay từ đầu), React thấy class khác bản server nên cảnh báo; chỉ áp cho thẻ này.
    <html lang="vi" className={inter.variable} suppressHydrationWarning>
      <body>
        <AntdRegistry>
          <AntdProvider>
            <Header />
            <main className="container site-main">{children}</main>
            <Footer />
            <GlobalLoader />
            {/* Chỉ chạy trong WebView của app React Native (chặn link sang màn native, báo tiêu đề). */}
            <AppBridge />
          </AntdProvider>
        </AntdRegistry>
        <JsonLd data={[organizationSchema(), websiteSchema()]} />
      </body>
    </html>
  )
}
