import React from 'react';
import { Link, NavLink } from 'react-router';
import { Layout } from 'antd';
import { env } from '@/config/env';
import { NAV_ITEMS } from '@/shared/utils/constants';
import classNames from 'classnames/bind';
import styles from './Header.module.scss';

const cx = classNames.bind(styles);
const { Header: AntHeader } = Layout;

// antd Layout.Header render thẻ <header>; nav dùng <NavLink> (thẻ <a> thật)
const Header: React.FC = () => (
  <AntHeader className={cx('header')}>
    <div className={cx('inner')}>
      <Link to="/" className={cx('logo')}>
        {env.SITE_NAME}
      </Link>
      <nav aria-label="Điều hướng chính">
        <ul className={cx('menu')}>
          {NAV_ITEMS.map((item) => (
            <li key={item.path}>
              <NavLink to={item.path} end={item.path === '/'} className={({ isActive }) => cx('menuLink', { active: isActive })}>
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  </AntHeader>
);

export default Header;
