import React from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import { SIDEBAR_MENU } from '@/shared/utils/constants';
import classNames from 'classnames/bind';
import styles from './Sidebar.module.scss';

const cx = classNames.bind(styles);
const ICON = '/icons/layout';

// Nhóm menu dùng <details>/<summary>: đóng/mở không cần JS, render được trên server
const Sidebar: React.FC = () => {
  const { pathname } = useLocation();

  return (
    <aside className={cx('sidebar')}>
      <div className={cx('sticky')}>
        <Link
          to="/"
          className={cx('bar')}
          aria-label="Trang chủ - Cục Phát triển doanh nghiệp tư nhân và kinh tế tập thể"
        >
          <span className={cx('logo')}>
            <img src={`${ICON}/logo-a1.svg`} alt="" width={19} height={25} className={cx('logoA1')} />
            <img src={`${ICON}/logo-a2.svg`} alt="" width={22} height={33} className={cx('logoA2')} />
            <span className={cx('logoP')}>P</span>
            <span className={cx('logoEd')}>ED</span>
          </span>
          <span className={cx('brandName')}>
            <span>BỘ TÀI CHÍNH</span>
            <strong>CỤC PHÁT TRIỂN DOANH NGHIỆP TƯ NHÂN VÀ KINH TẾ TẬP THỂ</strong>
          </span>
        </Link>
        <nav className={cx('nav')} aria-label="Menu quản trị">
          {SIDEBAR_MENU.map((group) => {
            const active = group.children.some((c) => c.path === pathname);
            return (
              <details key={group.label} open className={cx('group')}>
                <summary className={cx('parent', { active })}>
                  <img
                    src={`${ICON}/${group.icon}.svg`}
                    alt=""
                    width={20}
                    height={20}
                  />
                  <span className={cx('parentLabel')}>{group.label}</span>
                  <img
                    src={`${ICON}/${active ? 'chevron-active' : 'chevron-light'}.svg`}
                    alt=""
                    width={16}
                    height={16}
                    className={cx('chevron')}
                  />
                </summary>
                <ul className={cx('children')}>
                  {group.children.map((item) => (
                    <li key={item.path}>
                      <NavLink
                        to={item.path}
                        end
                        className={({ isActive }) =>
                          cx('child', { active: isActive })
                        }
                      >
                        {item.label}
                      </NavLink>
                    </li>
                  ))}
                </ul>
              </details>
            );
          })}
        </nav>
      </div>
    </aside>
  );
};

export default Sidebar;
