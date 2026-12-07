import type { Metadata } from 'next'
import { siteConfig } from '@/config/site'

export function absoluteUrl(path = '/'): string {
  return new URL(path, siteConfig.url).toString()
}

type BuildMetadataInput = {
  /** Bỏ trống ở trang chủ: title = tên site. Trang khác: "<title> | <tên site>". */
  title?: string
  description?: string
  /** Đường dẫn tương đối, vd "/blog/abc". Bỏ trống thì không xuất canonical. */
  path?: string
  image?: string
  noIndex?: boolean
  /** Có giá trị thì og:type = article (trang bài viết). */
  article?: { publishedTime: string; modifiedTime?: string; authors?: string[] }
}

export function buildMetadata({
  title,
  description = siteConfig.description,
  path,
  image = siteConfig.ogImage,
  noIndex = false,
  article,
}: BuildMetadataInput = {}): Metadata {
  const fullTitle = title ? `${title} | ${siteConfig.name}` : siteConfig.name

  return {
    title: title ?? { absolute: siteConfig.name },
    description,
    alternates: path ? { canonical: path } : undefined,
    openGraph: {
      ...(article ? { type: 'article', ...article } : { type: 'website' }),
      siteName: siteConfig.name,
      locale: siteConfig.locale,
      url: path,
      title: fullTitle,
      description,
      images: [{ url: image, width: 1200, height: 630, alt: fullTitle }],
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
      images: [image],
    },
    robots: noIndex ? { index: false, follow: false } : { index: true, follow: true },
  }
}
