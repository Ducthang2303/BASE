import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { AntdRegistry } from '@ant-design/nextjs-registry'
import { siteConfig } from '@/config/site'
import { buildMetadata } from '@/lib/seo/metadata'
import { organizationSchema, websiteSchema } from '@/lib/seo/schema'
import { AntdProvider } from '@/providers/AntdProvider'
import { JsonLd } from '@/components/seo/JsonLd'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import './globals.css'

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

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" className={inter.variable}>
      <body>
        <AntdRegistry>
          <AntdProvider>
            <Header />
            <main className="container site-main">{children}</main>
            <Footer />
          </AntdProvider>
        </AntdRegistry>
        <JsonLd data={[organizationSchema(), websiteSchema()]} />
      </body>
    </html>
  )
}
