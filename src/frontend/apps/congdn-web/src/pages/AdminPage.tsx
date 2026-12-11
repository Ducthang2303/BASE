import { api, QueryView } from '@aed/shared';
import { useQuery } from '@tanstack/react-query';
import { API_PREFIX } from '../service';
import { ServiceInfoCard, type ServiceInfo } from './ServiceInfo';

/** Trang theo vai trò: FE ẩn menu, nhưng chính backend mới chặn (403) nếu thiếu role quản trị. */
export function AdminPage() {
  const query = useQuery({
    queryKey: ['admin-ping'],
    queryFn: () => api.get<ServiceInfo>(`${API_PREFIX}/admin/ping`),
  });

  return (
    <section className="space-y-3">
      <h1 className="text-xl font-semibold">Quản trị</h1>
      <QueryView query={query} render={(info) => <ServiceInfoCard info={info} />} />
    </section>
  );
}
