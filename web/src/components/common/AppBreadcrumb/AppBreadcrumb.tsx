import React from 'react';
import { Link } from 'react-router';
import { Breadcrumb } from 'antd';
import type { BreadcrumbItem } from '@/interfaces/common.interface';
import classNames from 'classnames/bind';
import styles from './AppBreadcrumb.module.scss';

const cx = classNames.bind(styles);

interface AppBreadcrumbProps {
  items: BreadcrumbItem[];
}

// Mục cuối là trang hiện tại nên không render link
const AppBreadcrumb: React.FC<AppBreadcrumbProps> = ({ items }) => (
  <Breadcrumb
    className={cx('breadcrumb')}
    items={items.map((item, index) => ({
      key: item.path ?? item.title,
      title: item.path && index < items.length - 1 ? <Link to={item.path}>{item.title}</Link> : item.title,
    }))}
  />
);

export default AppBreadcrumb;
