/**
 * "/ho-tro-doanh-nghiep": mục cha trên menu và breadcrumb, chưa có trang riêng nên chuyển sang Hồ sơ doanh nghiệp
 * (trước đó ra 404). Khi có thiết kế trang tổng "Hỗ trợ doanh nghiệp" thì thay nội dung file này.
 */

import { redirect } from 'next/navigation'

export default function SupportPage() {
  redirect('/ho-tro-doanh-nghiep/ho-so-doanh-nghiep')
}
