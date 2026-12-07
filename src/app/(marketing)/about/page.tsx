import { buildMetadata } from '@/lib/seo/metadata'

export const metadata = buildMetadata({
  title: 'Giới thiệu',
  description: 'Giới thiệu về dự án base code Next.js chuẩn SEO.',
  path: '/about',
})

export default function AboutPage() {
  return (
    <>
      <h1>Giới thiệu</h1>
      <p>
        Đây là base code Next.js App Router kết hợp Ant Design, được tổ chức để mỗi trang mới đều
        đúng chuẩn SEO ngay từ đầu.
      </p>
    </>
  )
}
