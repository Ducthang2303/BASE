/**
 * Builder JSON-LD (dữ liệu có cấu trúc cho Google): Organization, WebSite, BreadcrumbList, Article.
 * Render bằng <JsonLd data={...} />. Cần loại khác (Product, FAQ...): thêm builder vào file này.
 */

import { siteConfig } from '@/core/constants/site'
import type { Post } from '@/core/types/post'
import { absoluteUrl } from '@/core/utils/helpers/seo-metadata'

export type BreadcrumbItem = { name: string; path: string }

export function organizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: siteConfig.name,
    url: siteConfig.url,
    logo: absoluteUrl(siteConfig.ogImage),
  }
}

export function websiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: siteConfig.name,
    url: siteConfig.url,
    inLanguage: 'vi',
  }
}

export function breadcrumbSchema(items: BreadcrumbItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  }
}

export function articleSchema(post: Post, path: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.description,
    image: absoluteUrl(post.image ?? siteConfig.ogImage),
    datePublished: post.publishedAt,
    dateModified: post.updatedAt ?? post.publishedAt,
    author: { '@type': 'Person', name: post.author },
    publisher: { '@type': 'Organization', name: siteConfig.name, logo: absoluteUrl(siteConfig.ogImage) },
    mainEntityOfPage: absoluteUrl(path),
    inLanguage: 'vi',
  }
}
