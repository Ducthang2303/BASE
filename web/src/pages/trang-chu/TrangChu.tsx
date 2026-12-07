import React from 'react';
import { Link } from 'react-router';
import { Card, Typography } from 'antd';
import { getDanhSachTinTuc } from '@/api';
import { env } from '@/config/env';
import { buildMeta } from '@/shared/seo/meta';
import { formatNgay } from '@/shared/utils/helper';
import classNames from 'classnames/bind';
import styles from './TrangChu.module.scss';
import type { Route } from './+types/TrangChu';

const cx = classNames.bind(styles);
const { Title, Paragraph } = Typography;

export const loader = async () => {
  const dsTinTuc = await getDanhSachTinTuc();
  return { dsTinMoi: dsTinTuc.slice(0, 3) };
};

export const meta: Route.MetaFunction = () =>
  buildMeta({
    title: 'Trang chủ',
    description: `${env.SITE_NAME} — cổng thông tin điện tử, cập nhật tin tức và thông báo mới nhất.`,
    path: '/',
  });

const TrangChu: React.FC<Route.ComponentProps> = ({ loaderData }) => {
  const { dsTinMoi } = loaderData;

  return (
    <div className={cx('wrapper')}>
      <section className={cx('hero')}>
        <img src="/og-default.jpg" alt={env.SITE_NAME} width={1200} height={630} className={cx('heroImage')} />
        <div>
          <Title level={1}>Chào mừng đến với {env.SITE_NAME}</Title>
          <Paragraph>
            Cổng thông tin điện tử cung cấp tin tức, thông báo và hướng dẫn sử dụng dịch vụ trực tuyến cho người dân và
            doanh nghiệp.
          </Paragraph>
        </div>
      </section>

      <section>
        <Title level={2}>Tin mới nhất</Title>
        <ul className={cx('newsList')}>
          {dsTinMoi.map((item) => (
            <li key={item.id}>
              <Card
                cover={<img src={item.anhDaiDien} alt={item.tieuDe} width={1200} height={630} loading="lazy" />}
              >
                <Title level={3} className={cx('newsTitle')}>
                  <Link to={`/tin-tuc/${item.slug}`}>{item.tieuDe}</Link>
                </Title>
                <time dateTime={item.ngayDang}>{formatNgay(item.ngayDang)}</time>
                <Paragraph>{item.moTa}</Paragraph>
              </Card>
            </li>
          ))}
        </ul>
        <Link to="/tin-tuc">Xem tất cả tin tức</Link>
      </section>
    </div>
  );
};

export default TrangChu;
