import React from 'react';
import { data } from 'react-router';
import { Typography } from 'antd';
import AppBreadcrumb from '@/components/common/AppBreadcrumb';
import type { BreadcrumbItem } from '@/interfaces/common.interface';
import type { TinTuc } from '@/interfaces/tin-tuc.interface';
import { getChiTietTinTuc } from '@/api';
import { buildMeta } from '@/shared/seo/meta';
import { buildArticleSchema, buildBreadcrumbSchema } from '@/shared/seo/schema';
import { formatNgay } from '@/shared/utils/helper';
import type { Route } from './+types/ChiTietTinTuc';

const { Title, Paragraph, Text } = Typography;

const getBreadcrumb = (tinTuc: TinTuc): BreadcrumbItem[] => [
  { title: 'Trang chủ', path: '/' },
  { title: 'Tin tức', path: '/tin-tuc' },
  { title: tinTuc.tieuDe, path: `/tin-tuc/${tinTuc.slug}` },
];

export const loader = async ({ params }: Route.LoaderArgs) => {
  const tinTuc = await getChiTietTinTuc(params.slug);
  if (!tinTuc) {
    throw data(null, { status: 404 });
  }
  return { tinTuc };
};

export const meta: Route.MetaFunction = ({ loaderData }) => {
  if (!loaderData) return buildMeta({ title: 'Không tìm thấy trang', noIndex: true });
  const { tinTuc } = loaderData;
  const path = `/tin-tuc/${tinTuc.slug}`;
  return buildMeta({
    title: tinTuc.tieuDe,
    description: tinTuc.moTa,
    path,
    image: tinTuc.anhDaiDien,
    type: 'article',
    schemas: [buildArticleSchema(tinTuc, path), buildBreadcrumbSchema(getBreadcrumb(tinTuc))],
  });
};

const ChiTietTinTuc: React.FC<Route.ComponentProps> = ({ loaderData }) => {
  const { tinTuc } = loaderData;

  return (
    <article>
      <AppBreadcrumb items={getBreadcrumb(tinTuc)} />
      <Title level={1}>{tinTuc.tieuDe}</Title>
      <Text type="secondary">
        <time dateTime={tinTuc.ngayDang}>{formatNgay(tinTuc.ngayDang)}</time> · {tinTuc.tacGia}
      </Text>
      <Paragraph strong>{tinTuc.moTa}</Paragraph>
      <img src={tinTuc.anhDaiDien} alt={tinTuc.tieuDe} width={1200} height={630} />
      {tinTuc.noiDung.map((doanVan, index) => (
        <Paragraph key={index}>{doanVan}</Paragraph>
      ))}
    </article>
  );
};

export default ChiTietTinTuc;
