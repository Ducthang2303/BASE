/**
 * Breadcrumb cho trang chi tiết: vừa hiện UI (antd) vừa xuất JSON-LD BreadcrumbList cho Google.
 * Phần tử cuối là trang hiện tại (không có link). Dùng được trong Server Component.
 */

import { Breadcrumb as UiBreadcrumb } from '@/shared/components/ui/Breadcrumb'
import { JsonLd } from '@/shared/components/seo/JsonLd'
import { breadcrumbSchema, type BreadcrumbItem } from '@/core/utils/helpers/seo-schema'

/** UI breadcrumb (antd) + BreadcrumbList JSON-LD. Phần tử cuối là trang hiện tại. */
export function Breadcrumb({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav aria-label="Breadcrumb" className="breadcrumb">
      <UiBreadcrumb
        items={items.map((item, i) => ({
          name: item.name,
          href: i < items.length - 1 ? item.path : undefined,
        }))}
      />
      <JsonLd data={breadcrumbSchema(items)} />
    </nav>
  )
}
