import { env } from '@/config/env';
import type { BreadcrumbItem } from '@/interfaces/common.interface';
import type { TinTuc } from '@/interfaces/tin-tuc.interface';

// Không import từ meta.ts để tránh vòng import
const abs = (path: string): string => (/^https?:\/\//.test(path) ? path : `${env.SITE_URL}${path}`);

export const buildOrganizationSchema = () => ({
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': `${env.SITE_URL}/#organization`,
  name: env.SITE_NAME,
  url: env.SITE_URL,
  logo: abs('/og-default.jpg'),
});

export const buildWebSiteSchema = () => ({
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': `${env.SITE_URL}/#website`,
  name: env.SITE_NAME,
  url: env.SITE_URL,
  inLanguage: 'vi-VN',
  publisher: { '@id': `${env.SITE_URL}/#organization` },
});

export const buildBreadcrumbSchema = (items: BreadcrumbItem[]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map((item, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: item.title,
    ...(item.path ? { item: abs(item.path) } : {}),
  })),
});

export const buildArticleSchema = (tinTuc: TinTuc, path: string) => ({
  '@context': 'https://schema.org',
  '@type': 'Article',
  headline: tinTuc.tieuDe,
  description: tinTuc.moTa,
  image: [abs(tinTuc.anhDaiDien)],
  datePublished: tinTuc.ngayDang,
  dateModified: tinTuc.ngayCapNhat,
  author: { '@type': 'Person', name: tinTuc.tacGia },
  publisher: { '@id': `${env.SITE_URL}/#organization` },
  mainEntityOfPage: abs(path),
  inLanguage: 'vi-VN',
});

export const getRootSchemas = () => [buildOrganizationSchema(), buildWebSiteSchema()];
