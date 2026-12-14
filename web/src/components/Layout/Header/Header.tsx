import React from 'react';
import { Link } from 'react-router';
import { Layout } from 'antd';
import { HEADER_LINKS } from '@/shared/utils/constants';
import classNames from 'classnames/bind';
import styles from './Header.module.scss';

const cx = classNames.bind(styles);
const { Header: AntHeader } = Layout;
const ICON = '/icons/layout';

// antd Layout.Header render thẻ <header>
const Header: React.FC = () => (
  <AntHeader className={cx('header')}>
    <div className={cx('inner')}>
      <Link to="/" className={cx('brand')} aria-label="Trang chủ - Cục Phát triển doanh nghiệp tư nhân và kinh tế tập thể">
        <span className={cx('logo')}>
          <img src={`${ICON}/logo-a1.svg`} alt="" width={19} height={25} className={cx('logoA1')} />
          <img src={`${ICON}/logo-a2.svg`} alt="" width={22} height={33} className={cx('logoA2')} />
          <span className={cx('logoP')}>P</span>
          <span className={cx('logoEd')}>ED</span>
        </span>
        <span className={cx('brandName')}>
          <span>BỘ TÀI CHÍNH</span>
          <strong>
            CỤC PHÁT TRIỂN DOANH NGHIỆP TƯ NHÂN
            <br />
            VÀ KINH TẾ TẬP THỂ
          </strong>
        </span>
      </Link>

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
  </AntHeader>
);

export default Header;
