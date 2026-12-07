import React from 'react';
import { Link } from 'react-router';
import { Typography } from 'antd';
import AppBreadcrumb from '@/components/common/AppBreadcrumb';
import { getDanhSachTinTuc } from '@/api';
import { buildMeta } from '@/shared/seo/meta';
import { formatNgay } from '@/shared/utils/helper';
import classNames from 'classnames/bind';
import styles from './TinTuc.module.scss';
import type { Route } from './+types/TinTuc';

const cx = classNames.bind(styles);
const { Title, Paragraph } = Typography;

const BREADCRUMB = [{ title: 'Trang chủ', path: '/' }, { title: 'Tin tức', path: '/tin-tuc' }];

export const loader = async () => ({ dsTinTuc: await getDanhSachTinTuc() });

export const meta: Route.MetaFunction = () =>
  buildMeta({
    title: 'Tin tức',
    description: 'Tin tức, thông báo mới nhất được cập nhật thường xuyên.',
    path: '/tin-tuc',
  });

const TinTuc: React.FC<Route.ComponentProps> = ({ loaderData }) => {
  const { dsTinTuc } = loaderData;

  return (
    <div>
      <AppBreadcrumb items={BREADCRUMB} />
      <Title level={1}>Tin tức</Title>
      <ul className={cx('list')}>
        {dsTinTuc.map((item, index) => (
          <li key={item.id} className={cx('item')}>
            <img
              src={item.anhDaiDien}
              alt={item.tieuDe}
              width={240}
              height={126}
              loading={index === 0 ? 'eager' : 'lazy'}
              className={cx('thumb')}
            />
            <div>
              <Title level={2} className={cx('title')}>
                <Link to={`/tin-tuc/${item.slug}`}>{item.tieuDe}</Link>
              </Title>
              <time dateTime={item.ngayDang}>{formatNgay(item.ngayDang)}</time>
              <Paragraph>{item.moTa}</Paragraph>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default TinTuc;
