import React from 'react';
import { Layout } from 'antd';
import Header from './Header/Header';
import Sidebar from './Sidebar/Sidebar';
import classNames from 'classnames/bind';
import styles from './MasterLayout.module.scss';

const cx = classNames.bind(styles);
const { Content } = Layout;

interface MasterLayoutProps {
  children: React.ReactNode;
}

// Component thường (KHÔNG khai báo làm route module): root.tsx bọc <Outlet/> và ErrorBoundary bằng layout này
const MasterLayout: React.FC<MasterLayoutProps> = ({ children }) => (
  <div className={cx('layout')}>
    {/* Sidebar cao hết trang bên trái; header + nội dung ở cột phải */}
    <Sidebar />
    <Layout className={cx('main')}>
      <Header />
      {/* antd Layout.Content render thẻ <main> */}
      <Content className={cx('content')}>
        <div className={cx('container')}>{children}</div>
      </Content>
    </Layout>
  </div>
);

export default MasterLayout;
