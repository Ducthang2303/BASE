import React from 'react';
import { Link } from 'react-router';
import { Layout } from 'antd';
import { env } from '@/config/env';
import { NAV_ITEMS } from '@/shared/utils/constants';
import classNames from 'classnames/bind';
import styles from './Footer.module.scss';

const cx = classNames.bind(styles);
const { Footer: AntFooter } = Layout;

// antd Layout.Footer render thẻ <footer>
const Footer: React.FC = () => (
  <AntFooter className={cx('footer')}>
    <div className={cx('inner')}>
      <ul className={cx('links')}>
        {NAV_ITEMS.map((item) => (
          <li key={item.path}>
            <Link to={item.path}>{item.label}</Link>
          </li>
        ))}
      </ul>
      <p className={cx('copyright')}>
        © {env.SITE_NAME} — Phiên bản {env.APP_VERSION}
      </p>
    </div>
  </AntFooter>
);

export default Footer;
