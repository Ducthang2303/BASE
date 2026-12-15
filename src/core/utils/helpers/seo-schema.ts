/**
 * Builder JSON-LD (dữ liệu có cấu trúc cho Google): Organization, WebSite, BreadcrumbList, Article, Event.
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

/**
 * JSON-LD Event cho trang chi tiết sự kiện (/su-kien/[slug]): Google có thể hiện ngày, địa điểm trên kết quả tìm kiếm.
 * Ngày nhận "DD/MM/YYYY" + giờ "HH:mm" như dữ liệu sự kiện, đổi sang ISO kèm múi giờ +07:00.
 */
export function eventSchema(e: {
  title: string
  summary: string
  date: string
  endDate?: string
  time: string
  location: string
  mode: 'truc-tiep' | 'truc-tuyen' | 'ket-hop'
  status: string
  organizer: string
  image?: string
}, path: string) {
  const iso = (d: string, t: string) => `${d.split('/').reverse().join('-')}T${t}:00+07:00`
  const [start, end] = e.time.split('–').map((s) => s.trim())
  const place = { '@type': 'Place', name: e.location, address: e.location }
  const virtual = { '@type': 'VirtualLocation', url: absoluteUrl(path) }
  return {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: e.title,
    description: e.summary,
    startDate: iso(e.date, start),
    endDate: iso(e.endDate ?? e.date, end),
    eventAttendanceMode: `https://schema.org/${
      { 'truc-tiep': 'Offline', 'truc-tuyen': 'Online', 'ket-hop': 'Mixed' }[e.mode]
    }EventAttendanceMode`,
    eventStatus: `https://schema.org/${e.status === 'tam-hoan' ? 'EventPostponed' : 'EventScheduled'}`,
    location: e.mode === 'truc-tuyen' ? virtual : e.mode === 'ket-hop' ? [place, virtual] : place,
    image: absoluteUrl(e.image ?? siteConfig.ogImage),
    organizer: { '@type': 'Organization', name: e.organizer },
    url: absoluteUrl(path),
    inLanguage: 'vi',
  }
}
