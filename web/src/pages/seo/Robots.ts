import { env } from '@/config/env';
import { toAbsoluteUrl } from '@/shared/seo/meta';

export const loader = () => {
  const content =
    env.NODE_ENV === 'production'
      ? `User-agent: *\nAllow: /\nDisallow: /api\n\nSitemap: ${toAbsoluteUrl('/sitemap.xml')}\n`
      : 'User-agent: *\nDisallow: /\n';

  return new Response(content, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' },
  });
};
