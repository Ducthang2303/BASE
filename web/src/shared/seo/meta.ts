import type { MetaDescriptor } from 'react-router';
import { env } from '@/config/env';
import { DEFAULT_OG_IMAGE, OG_IMAGE_HEIGHT, OG_IMAGE_WIDTH } from '@/shared/utils/constants';
import { getRootSchemas } from './schema';

interface BuildMetaParams {
  title: string;
  description?: string;
  path?: string; // đường dẫn tương đối, vd: "/tin-tuc"
  image?: string; // tương đối hoặc tuyệt đối
  noIndex?: boolean;
  type?: 'website' | 'article';
  schemas?: object[]; // JSON-LD riêng của trang
}

export const toAbsoluteUrl = (path: string): string =>
  /^https?:\/\//.test(path) ? path : `${env.SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;

/**
 * Meta của route con THAY THẾ meta của root (React Router không gộp),
 * nên buildMeta luôn kèm JSON-LD Organization + WebSite của root.
 */
export const buildMeta = ({
  title,
  description = '',
  path = '/',
  image = DEFAULT_OG_IMAGE,
  noIndex = false,
  type = 'website',
  schemas = [],
}: BuildMetaParams): MetaDescriptor[] => {
  const fullTitle = `${title} | ${env.SITE_NAME}`;
  const url = toAbsoluteUrl(path);
  const imageUrl = toAbsoluteUrl(image);

  return [
    { title: fullTitle },
    { name: 'description', content: description },
    { name: 'robots', content: noIndex ? 'noindex, nofollow' : 'index, follow' },
    { tagName: 'link', rel: 'canonical', href: url },

    // Open Graph
    { property: 'og:type', content: type },
    { property: 'og:site_name', content: env.SITE_NAME },
    { property: 'og:locale', content: 'vi_VN' },
    { property: 'og:title', content: fullTitle },
    { property: 'og:description', content: description },
    { property: 'og:url', content: url },
    { property: 'og:image', content: imageUrl },
    { property: 'og:image:width', content: String(OG_IMAGE_WIDTH) },
    { property: 'og:image:height', content: String(OG_IMAGE_HEIGHT) },

    // Twitter card
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: fullTitle },
    { name: 'twitter:description', content: description },
    { name: 'twitter:image', content: imageUrl },

    // JSON-LD
    ...[...getRootSchemas(), ...schemas].map((schema) => ({ 'script:ld+json': schema })),
  ];
};
