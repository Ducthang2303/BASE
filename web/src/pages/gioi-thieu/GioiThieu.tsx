import React from 'react';
import { Typography } from 'antd';
import AppBreadcrumb from '@/components/common/AppBreadcrumb';
import { env } from '@/config/env';
import { buildMeta } from '@/shared/seo/meta';
import type { Route } from './+types/GioiThieu';

const { Title, Paragraph } = Typography;

const BREADCRUMB = [{ title: 'Trang chủ', path: '/' }, { title: 'Giới thiệu', path: '/gioi-thieu' }];

export const meta: Route.MetaFunction = () =>
  buildMeta({
    title: 'Giới thiệu',
    description: `Giới thiệu về ${env.SITE_NAME}: chức năng, nhiệm vụ và các dịch vụ cung cấp.`,
    path: '/gioi-thieu',
  });

const GioiThieu: React.FC = () => (
  <article>
    <AppBreadcrumb items={BREADCRUMB} />
    <Title level={1}>Giới thiệu</Title>
    <Paragraph>
      {env.SITE_NAME} là kênh thông tin chính thức, cung cấp tin tức, văn bản và hướng dẫn thủ tục cho người dân.
    </Paragraph>
    <Title level={2}>Chức năng chính</Title>
    <ul>
      <li>Đăng tải tin tức, thông báo chính thức.</li>
      <li>Hướng dẫn tra cứu thông tin trực tuyến.</li>
      <li>Tiếp nhận góp ý của người dân.</li>
    </ul>
  </article>
);

export default GioiThieu;
