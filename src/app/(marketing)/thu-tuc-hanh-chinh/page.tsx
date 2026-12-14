/**
 * Trang "/thu-tuc-hanh-chinh": banner (h1 + mô tả) → ô tìm kiếm + nút Dịch vụ công → danh sách thủ tục.
 * Desktop: lưới thẻ 3 cột (≤ 1100px: 2 cột). Điện thoại (≤ 860px, Figma mobile): cùng HTML, CSS đổi thành
 * thanh tiêu đề riêng (thay đầu trang logo), một thẻ trắng chứa ô tìm, nút, số lượng và danh sách dạng hàng.
 * Server Component: tìm kiếm bằng form GET (?q=), chạy cả khi chưa tải JS; canonical không kèm ?q.
 */

import Image from 'next/image'
import Link from 'next/link'
import {
  BellOutlined,
  FileTextOutlined,
  LeftOutlined,
  RightOutlined,
  SearchOutlined,
} from '@/shared/components/ui/icons'
import { buildMetadata } from '@/core/utils/helpers/seo-metadata'
import { normalizeText } from '@/core/utils/helpers/slugify'
import { PUBLIC_SERVICE_URL, getProcedures } from '@/core/services/procedures'

const PATH = '/thu-tuc-hanh-chinh'
// Chiều cao 8 cột của hình trang trí trên điện thoại (Figma "div.skyline").
const SKYLINE = [30, 61, 41, 74, 54, 87, 67, 47]

export const metadata = buildMetadata({
  title: 'Thủ tục hành chính',
  description:
    'Thông tin về thủ tục hành chính cho doanh nghiệp nhỏ và vừa: điều kiện, thành phần hồ sơ, biểu mẫu và cách thức nộp hồ sơ trực tuyến.',
  path: PATH,
})

export default async function ProceduresPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[] }>
}) {
  const { q } = await searchParams
  const query = (typeof q === 'string' ? q : '').trim()
  const all = await getProcedures()
  const keyword = normalizeText(query)
  const items = all.filter((p) => normalizeText(p.title).includes(keyword))

  return (
    <div className="procedures">
      {/* Chỉ hiện trên điện thoại. Kính lúp là <label> nên bấm vào sẽ focus ô tìm kiếm mà không cần JS. */}
      <div className="procedures-appbar">
        <Link href="/" aria-label="Về trang chủ">
          <LeftOutlined />
        </Link>
        <p>Thủ tục hành chính</p>
        <label htmlFor="procedure-q" aria-label="Tìm thủ tục">
          <SearchOutlined />
        </label>
        {/* ponytail: chưa có thông báo (cần đăng nhập) → chỉ hiển thị chuông, không gắn số giả. */}
        <span aria-hidden>
          <BellOutlined />
        </span>
      </div>

      <section className="procedures-hero">
        <div className="container procedures-hero-inner">
          <h1 className="procedures-title">
            Thủ tục hành chính
            {/* Điện thoại ẩn đoạn này và hiện "DNNVV" bằng CSS. */}
            <span className="procedures-title-long">
              {' '}
              doanh nghiệp <span>nhỏ và vừa</span>
            </span>
          </h1>
          <p>
            Cung cấp thông tin về thủ tục hành chính, điều kiện, thành phần hồ sơ, biểu mẫu và cách thức nộp hồ sơ
            trực tuyến cho doanh nghiệp.
          </p>
        </div>
        <Image src="/images/hero-art.png" alt="" width={545} height={134} className="procedures-hero-art" priority />
        <div className="procedures-skyline" aria-hidden>
          {SKYLINE.map((height) => (
            <i key={height} style={{ height }} />
          ))}
        </div>
      </section>

      <section className="container procedures-panel" aria-labelledby="procedure-list-title">
        <div className="procedures-head">
          <h2 id="procedure-list-title">Danh sách thủ tục</h2>
          <span>{String(all.length).padStart(2, '0')} thủ tục</span>
        </div>

        <div className="procedures-search-row">
          <form action={PATH} className="procedures-search" role="search">
            <input
              id="procedure-q"
              type="search"
              name="q"
              defaultValue={query}
              key={query}
              placeholder="Nhập từ khóa thủ tục hành chính"
              aria-label="Từ khóa thủ tục hành chính"
            />
            <button type="submit" aria-label="Tìm kiếm">
              <SearchOutlined />
            </button>
          </form>
          <a href={PUBLIC_SERVICE_URL} className="procedures-portal" target="_blank" rel="noopener noreferrer">
            Dịch vụ công trực tuyến
          </a>
        </div>

        {query && (
          <Link href={PATH} className="procedures-clear">
            Xóa tìm kiếm
          </Link>
        )}

        <p className="procedures-count">
          Hiển thị {items.length} trong tổng số {all.length} thủ tục
        </p>

        {items.length > 0 ? (
          <ul className="procedures-list">
            {items.map((p) => (
              <li key={p.slug}>
                {/* Trang chi tiết: [slug]/page.tsx (thủ tục chưa có nội dung sẽ ra 404). */}
                <Link href={`${PATH}/${p.slug}`} className="procedure-card">
                  <span className="procedure-icon">
                    <FileTextOutlined />
                  </span>
                  <h3>{p.title}</h3>
                  <RightOutlined className="procedure-arrow" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="procedures-empty">
            Không tìm thấy thủ tục phù hợp.
          </p>
        )}
      </section>
    </div>
  )
}
