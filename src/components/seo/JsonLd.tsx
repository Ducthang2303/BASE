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
