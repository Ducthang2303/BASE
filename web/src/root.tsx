import React from 'react';
import { isRouteErrorResponse, Links, Meta, Outlet, Scripts, ScrollRestoration } from 'react-router';
import { ConfigProvider } from 'antd';
import viVN from 'antd/locale/vi_VN';
import { MasterLayout } from '@/components/Layout';
import antdTheme from '@/config/theme';
import Page404 from '@/pages/Error/Page404';
import Page500 from '@/pages/Error/Page500';
import { buildMeta } from '@/shared/seo/meta';
import { getRootSchemas } from '@/shared/seo/schema';
import { LoadingProvider } from '@/shared/context/UseLoadingContext';
import 'antd/dist/reset.css';
import '@/styles/global.scss';
import type { Route } from './+types/root';

export const links: Route.LinksFunction = () => [
  { rel: 'icon', href: '/favicon.ico' },
  { rel: 'preload', href: '/fonts/roboto/Roboto-Regular.ttf', as: 'font', type: 'font/ttf', crossOrigin: 'anonymous' },
];

// Meta của root chỉ dùng khi lỗi nổi lên tới ErrorBoundary gốc (route con đều có meta riêng)
export const meta: Route.MetaFunction = ({ error }) => {
  if (error) {
    const is404 = isRouteErrorResponse(error) && error.status === 404;
    return buildMeta({ title: is404 ? 'Không tìm thấy trang' : 'Lỗi hệ thống', noIndex: true });
  }
  return getRootSchemas().map((schema) => ({ 'script:ld+json': schema }));
};

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <html lang="vi">
    <head>
      <meta charSet="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <Meta />
      <Links />
    </head>
    <body>
      <ConfigProvider theme={antdTheme} locale={viVN}>
        <LoadingProvider>{children}</LoadingProvider>
      </ConfigProvider>
      <ScrollRestoration />
      <Scripts />
    </body>
  </html>
);

const App: React.FC = () => (
  <MasterLayout>
    <Outlet />
  </MasterLayout>
);

export const ErrorBoundary: React.FC<Route.ErrorBoundaryProps> = ({ error }) => {
  const is404 = isRouteErrorResponse(error) && error.status === 404;
  if (!is404) console.error(error);
  return <MasterLayout>{is404 ? <Page404 /> : <Page500 />}</MasterLayout>;
};

export default App;
