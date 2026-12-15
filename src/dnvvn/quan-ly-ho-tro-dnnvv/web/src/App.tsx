import { AppShell, RequireAuth } from '@aed/shared';
import { Route, Routes } from 'react-router-dom';
import { AdminPage } from './pages/AdminPage';
import { HomePage } from './pages/HomePage';
import { MePage } from './pages/MePage';
import { ROLE_QUAN_TRI, SERVICE_TITLE } from './service';

const nav = [
  { to: '/', label: 'Trang chủ' },
  { to: '/tai-khoan', label: 'Tài khoản' },
  { to: '/quan-tri', label: 'Quản trị', role: ROLE_QUAN_TRI },
];

export function App() {
  return (
    <AppShell title={SERVICE_TITLE} nav={nav}>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/tai-khoan" element={<RequireAuth><MePage /></RequireAuth>} />
        <Route path="/quan-tri" element={<RequireAuth role={ROLE_QUAN_TRI}><AdminPage /></RequireAuth>} />
        <Route path="*" element={<p>Không tìm thấy trang.</p>} />
      </Routes>
    </AppShell>
  );
}
