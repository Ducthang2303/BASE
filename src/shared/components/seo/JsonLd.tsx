/**
 * Render thẻ <script type="application/ld+json"> chứa dữ liệu có cấu trúc.
 * Escape ký tự "<" để chống XSS. Dữ liệu lấy từ builder trong core/utils/helpers/seo-schema.ts.
 */

type Props = { data: object | object[] }

export function JsonLd({ data }: Props) {
  return (
    <script
      type="application/ld+json"
      // Escape "<" để tránh XSS (khuyến nghị của Next.js).
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  )
}
