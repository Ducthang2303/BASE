import { getDanhSachTinTuc } from '@/api';
import { toAbsoluteUrl } from '@/shared/seo/meta';
import { STATIC_ROUTES } from '@/shared/utils/constants';

const toUrlTag = (path: string, lastmod: string) =>
  `  <url>\n    <loc>${toAbsoluteUrl(path)}</loc>\n    <lastmod>${lastmod.slice(0, 10)}</lastmod>\n  </url>`;

export const loader = async () => {
  const dsTinTuc = await getDanhSachTinTuc();
  // ponytail: route tĩnh lấy lastmod = ngày cập nhật tin mới nhất; tách riêng khi có CMS cho trang tĩnh
  const latest = dsTinTuc.reduce((max, item) => (item.ngayCapNhat > max ? item.ngayCapNhat : max), '1970-01-01');

  const urls = [
    ...STATIC_ROUTES.map((path) => toUrlTag(path, latest)),
    ...dsTinTuc.map((item) => toUrlTag(`/tin-tuc/${item.slug}`, item.ngayCapNhat)),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600' },
  });
};
