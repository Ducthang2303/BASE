import React from 'react';
import { Link } from 'react-router';
import { HEADER_LINKS } from '@/shared/utils/constants';
import classNames from 'classnames/bind';
import styles from './Header.module.scss';

const cx = classNames.bind(styles);
const ICON = '/icons/layout';

// Thẻ <header> thường: Layout.Header của antd đè màu/chiều cao/line-height khi build
const Header: React.FC = () => (
  <header className={cx('header')}>
    <div className={cx('inner')}>
      <div className={cx('tools')}>
        {HEADER_LINKS.map((item) => (
          <Link key={item.path} to={item.path} className={cx('tool')}>
            <img src={`${ICON}/${item.icon}.svg`} alt="" width={16} height={16} />
            {item.label}
          </Link>
        ))}
        {/* ponytail: chưa có đa ngôn ngữ, nút chỉ hiển thị */}
        <button type="button" className={cx('tool')}>
          <img src={`${ICON}/globe.svg`} alt="" width={16} height={16} />
          Tiếng Việt
          <img src={`${ICON}/chevron-white.svg`} alt="" width={16} height={16} />
        </button>
        <button type="button" className={cx('notification')} aria-label="Thông báo">
          <img src={`${ICON}/bell.svg`} alt="" width={16} height={16} />
          <span className={cx('dot')} />
        </button>
        {/* ponytail: dữ liệu người dùng tĩnh theo design, nối API khi có đăng nhập */}
        <button type="button" className={cx('profile')}>
          <span className={cx('avatar')}>NA</span>
          <span className={cx('profileText')}>
            <strong>Nguyễn Minh An</strong>
            <span>Người dùng DNNVV</span>
          </span>
          <img src={`${ICON}/chevron-white.svg`} alt="" width={16} height={16} />
        </button>
      </div>
    </div>
  </header>
);

export default Header;
