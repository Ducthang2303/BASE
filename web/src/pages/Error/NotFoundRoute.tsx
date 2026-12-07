import { data } from 'react-router';
import { buildMeta } from '@/shared/seo/meta';
import type { Route } from './+types/NotFoundRoute';

// Route "*": trả HTTP 404 thật, ErrorBoundary gốc hiển thị Page404.
// Tách khỏi Page404.tsx vì không được import default export của route module từ nơi khác.
export const loader = () => {
  throw data(null, { status: 404 });
};

export const meta: Route.MetaFunction = () => buildMeta({ title: 'Không tìm thấy trang', noIndex: true });

const NotFoundRoute = () => null;

export default NotFoundRoute;
