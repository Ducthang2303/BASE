import { api, QueryView } from '@aed/shared';
import { useQuery } from '@tanstack/react-query';
import { API_PREFIX } from '../service';

interface CurrentUser {
  userId: string;
  userName: string;
  roles: string[];
}

/** Trang cần đăng nhập: backend đọc người dùng từ access token. */
export function MePage() {
  const query = useQuery({ queryKey: ['me'], queryFn: () => api.get<CurrentUser>(`${API_PREFIX}/me`) });

  return (
    <section className="space-y-3">
      <h1 className="text-xl font-semibold">Tài khoản</h1>
      <QueryView
        query={query}
        render={(user) => (
          <dl className="grid grid-cols-[10rem_1fr] gap-y-1 rounded border bg-white p-4 text-sm">
            <dt className="text-slate-500">Tên đăng nhập</dt>
            <dd>{user.userName}</dd>
            <dt className="text-slate-500">Mã người dùng</dt>
            <dd className="font-mono">{user.userId}</dd>
            <dt className="text-slate-500">Vai trò</dt>
            <dd>{user.roles.join(', ')}</dd>
          </dl>
        )}
      />
    </section>
  );
}
