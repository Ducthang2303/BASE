import type { ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import { auth } from './auth';

export interface NavItem {
  to: string;
  label: string;
  role?: string;
}

/** Khung chung: thanh trên (tên phần mềm, menu, đăng nhập/đăng xuất) + nội dung. */
export function AppShell({ title, nav, children }: { title: string; nav: NavItem[]; children: ReactNode }) {
  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `rounded px-3 py-1.5 text-sm ${isActive ? 'bg-white/20 font-semibold' : 'hover:bg-white/10'}`;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="bg-blue-800 text-white">
        <div className="mx-auto flex max-w-6xl items-center gap-6 px-4 py-3">
          <span className="font-semibold">{title}</span>
          <nav className="flex flex-1 gap-1">
            {nav
              .filter((item) => !item.role || auth.hasRole(item.role))
              .map((item) => (
                <NavLink key={item.to} to={item.to} end className={linkClass}>
                  {item.label}
                </NavLink>
              ))}
          </nav>
          {auth.authenticated ? (
            <div className="flex items-center gap-3 text-sm">
              <span>{auth.userName}</span>
              <button className="rounded bg-white/15 px-3 py-1.5 hover:bg-white/25" onClick={() => void auth.logout()}>
                Đăng xuất
              </button>
            </div>
          ) : (
            <button className="rounded bg-white px-3 py-1.5 text-sm font-semibold text-blue-800" onClick={() => void auth.login()}>
              Đăng nhập
            </button>
          )}
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
    </div>
  );
}
