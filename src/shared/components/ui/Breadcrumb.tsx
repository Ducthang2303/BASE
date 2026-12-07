'use client'

/**
 * Wrapper client cho Breadcrumb antd: nhận items { name, href } và render link bằng next/link.
 * Thường không dùng trực tiếp: dùng shared/components/seo/Breadcrumb (có thêm JSON-LD).
 */

import Link from 'next/link'
import { Breadcrumb as AntBreadcrumb } from 'antd'

type Props = { items: { name: string; href?: string }[] }

export function Breadcrumb({ items }: Props) {
  return (
    <AntBreadcrumb
      items={items.map((item) => ({
        title: item.href ? <Link href={item.href}>{item.name}</Link> : item.name,
      }))}
    />
  )
}
