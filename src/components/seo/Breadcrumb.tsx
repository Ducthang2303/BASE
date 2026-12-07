import { Breadcrumb as UiBreadcrumb } from '@/components/ui/Breadcrumb'
import { JsonLd } from '@/components/seo/JsonLd'
import { breadcrumbSchema, type BreadcrumbItem } from '@/lib/seo/schema'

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
