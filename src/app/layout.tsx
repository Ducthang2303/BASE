/**
 * Root layout: khung HTML chung cho mọi trang.
 * - Khai báo metadataBase + title template (mọi page kế thừa qua buildMetadata).
 * - Nạp font Inter, globals.css, AntdRegistry (trích CSS antd khi SSR, tránh FOUC) và AntdProvider (theme, locale vi).
 * - Render Header, <main>, Footer, GlobalLoader (overlay khi đang gọi API), NativeAppBridge (chỉ chạy trong app) và JSON-LD Organization + WebSite.
 * Server Component: KHÔNG thêm 'use client'.
 */

import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import { AntdRegistry } from '@ant-design/nextjs-registry'
import { siteConfig } from '@/core/constants/site'
import { buildMetadata } from '@/core/utils/helpers/seo-metadata'
import { organizationSchema, websiteSchema } from '@/core/utils/helpers/seo-schema'
import { AntdProvider } from '@/shared/providers/AntdProvider'
import { NativeAppBridge } from '@/shared/providers/NativeAppBridge'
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
 * viewport-fit=cover: trang phủ cả vùng tai thỏ để app (Capacitor, iOS) tự chừa bằng
 * env(safe-area-inset-*) trong globals.css; nếu không, nội dung cuộn lên đè thanh trạng thái.
 */
export const viewport: Viewport = { viewportFit: 'cover' }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" className={inter.variable}>
      <body>
        <AntdRegistry>
          <AntdProvider>
            <Header />
            <main className="container site-main">{children}</main>
            <Footer />
            <GlobalLoader />
            {/* Chỉ chạy trong app Capacitor (nút Back, class is-native-app); trên web không làm gì. */}
            <NativeAppBridge />
          </AntdProvider>
        </AntdRegistry>
        <JsonLd data={[organizationSchema(), websiteSchema()]} />
      </body>
    </html>
  )
}
