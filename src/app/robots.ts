/**
 * Sinh /robots.txt: cho phép crawl toàn site, chặn /api, trỏ tới sitemap.xml.
 */

import type { MetadataRoute } from 'next'
import { absoluteUrl } from '@/core/utils/helpers/seo-metadata'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: '/api' },
    sitemap: absoluteUrl('/sitemap.xml'),
  }
}
