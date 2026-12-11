import { api, QueryView } from '@aed/shared';
import { useQuery } from '@tanstack/react-query';
import { API_PREFIX } from '../service';
import { ServiceInfoCard, type ServiceInfo } from './ServiceInfo';

/** Trang công khai: gọi endpoint /public/** không cần đăng nhập. */
export function HomePage() {
  const query = useQuery({
    queryKey: ['public-ping'],
    queryFn: () => api.get<ServiceInfo>(`${API_PREFIX}/public/ping`),
  });

  return (
    <section className="space-y-3">
      <h1 className="text-xl font-semibold">Trang chủ</h1>
      <QueryView query={query} render={(info) => <ServiceInfoCard info={info} />} />
    </section>
  );
}
