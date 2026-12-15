'use client'

/**
 * Nội dung trang chi tiết nhà cung cấp thị trường, ngành hàng (Figma web + điện thoại):
 * khối "Thông tin nhà cung cấp" (logo, liên hệ, giới thiệu) và khối "Ấn phẩm của nhà cung cấp"
 * (tìm kiếm, sắp xếp theo ngày, phân trang).
 * - Web và điện thoại khác bố cục nên cùng render, CSS (`.sd-web` / `.sd-mobile`) chọn bản; xem pages ở
 *   app/(marketing)/ho-tro-doanh-nghiep/thong-tin-thi-truong/nha-cung-cap/[slug].
 * - Web: bảng 5 dòng/trang + phân trang. Điện thoại: thẻ, hiện 4 ấn phẩm rồi nút "Tải thêm ấn phẩm".
 * Tiêu đề ấn phẩm dẫn sang PublicationDetail.
 * ponytail: chưa có tệp PDF thật, nút PDF chỉ hiện thông báo.
 */

import { useState } from 'react'
import Link from 'next/link'
import { publicationPath } from '@/core/services/market-info'
import {
  EnvironmentOutlined,
  FileOutlined,
  FilePdfOutlined,
  GlobalOutlined,
  MailOutlined,
  PhoneOutlined,
  SearchOutlined,
  SwapOutlined,
  DownOutlined,
} from '@ant-design/icons'
import { App } from '@/shared/components/ui/antd'
import { AppButton } from '@/shared/components/ui/AppButton'
import { AppPagination } from '@/shared/components/ui/AppPagination'
import { AppSearch } from '@/shared/components/ui/AppSearch'
import { SectionCard } from '@/shared/components/ui/SectionCard'
import { normalizeText } from '@/core/utils/helpers/slugify'
import type { SupplierDetail as Supplier } from '@/core/types/market-info'

/** Web: 5 ấn phẩm / trang (Figma "Hiển thị 1 đến 5"). */
const PAGE_SIZE = 5
/** Điện thoại: Figma hiện 4 ấn phẩm, mỗi lần "Tải thêm" mở thêm 4. */
const MOBILE_STEP = 4

/** DD/MM/YYYY → số để so sánh ngày (chuỗi không sắp xếp đúng được). */
const dateValue = (date: string) => {
  const [d, m, y] = date.split('/').map(Number)
  return y * 10000 + m * 100 + d
}

export function SupplierDetail({ supplier }: { supplier: Supplier }) {
  const { message } = App.useApp()
  const [keyword, setKeyword] = useState('')
  const [query, setQuery] = useState('')
  // Mặc định mới nhất trước, như thứ tự trong Figma.
  const [newestFirst, setNewestFirst] = useState(true)
  const [page, setPage] = useState(1)
  const [shown, setShown] = useState(MOBILE_STEP)
  const [introOpen, setIntroOpen] = useState(false)

  const needle = normalizeText(query.trim())
  const matched = supplier.publications
    .filter((p) => !needle || normalizeText(p.title).includes(needle))
    .sort((a, b) => (newestFirst ? dateValue(b.date) - dateValue(a.date) : dateValue(a.date) - dateValue(b.date)))

  const pages = Math.max(1, Math.ceil(matched.length / PAGE_SIZE))
  // Đổi từ khoá hoặc chiều sắp xếp đều về trang 1, nhưng kẹp lại phòng trang hiện tại vượt số trang mới.
  const current = Math.min(page, pages)
  const from = (current - 1) * PAGE_SIZE
  const rows = matched.slice(from, from + PAGE_SIZE)

  const search = (value: string) => {
    setQuery(value)
    setPage(1)
    setShown(MOBILE_STEP)
  }
  const download = () => message.info('Tệp PDF mẫu, chưa có tệp thật')

  const contacts = [
    { icon: <EnvironmentOutlined />, label: 'Địa chỉ', value: supplier.address },
    { icon: <PhoneOutlined />, label: 'Số điện thoại', value: supplier.phone },
    { icon: <MailOutlined />, label: 'Email', value: supplier.email },
    { icon: <GlobalOutlined />, label: 'Website', value: supplier.website },
  ]

  return (
    <div className="container sd-body">
      <SectionCard title="Thông tin nhà cung cấp" className="sd-card sd-profile">
        <div className="sd-profile-grid">
          <div className="sd-logo">
            <b style={{ background: supplier.color }} aria-hidden>
              {supplier.initials}
            </b>
            <span className="sd-web">Logo nhà cung cấp</span>
          </div>
          <div className="sd-profile-main">
            <h2 className="sd-name">{supplier.name}</h2>
            <span className="sd-kind">{supplier.kind}</span>
            <ul className="sd-contacts">
              {contacts.map((c) => (
                <li key={c.label}>
                  <span aria-hidden>{c.icon}</span>
                  <p>
                    <b>{c.label}:</b> {c.value}
                  </p>
                </li>
              ))}
            </ul>
            <div className="sd-actions sd-mobile">
              <AppButton variant="primary-outline" block leadingIcon={<PhoneOutlined />} label="Gọi" href={`tel:${supplier.phone.replace(/\s/g, '')}`} />
              <AppButton variant="primary-outline" block leadingIcon={<MailOutlined />} label="Email" href={`mailto:${supplier.email}`} />
              <AppButton variant="primary-outline" block leadingIcon={<GlobalOutlined />} label="Website" href={`https://${supplier.website}`} target="_blank" rel="noopener noreferrer" />
            </div>
            <div className="sd-intro sd-web">
              <h3>Giới thiệu</h3>
              {supplier.intro.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </div>
        </div>
      </SectionCard>

      {/* Điện thoại: giới thiệu tách thành khối riêng, rút gọn còn 2 đoạn đầu kèm "Xem thêm". */}
      <SectionCard title="Giới thiệu" className="sd-card sd-mobile">
        <div className="sd-intro-text">
          {(introOpen ? supplier.intro : supplier.intro.slice(0, 2)).map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
        {supplier.intro.length > 2 && (
          <button type="button" className="sd-more" aria-expanded={introOpen} onClick={() => setIntroOpen((v) => !v)}>
            {introOpen ? 'Thu gọn' : 'Xem thêm'} <DownOutlined className={introOpen ? 'is-open' : undefined} aria-hidden />
          </button>
        )}
      </SectionCard>

      <SectionCard
        title={
          <>
            <span className="sd-web">Ấn phẩm của nhà cung cấp</span>
            <span className="sd-mobile">Ấn phẩm ({supplier.publications.length})</span>
          </>
        }
        className="sd-card sd-pubs"
      >
        <div className="sd-toolbar">
          <p className="sd-count sd-web">
            {matched.length
              ? `Hiển thị ${from + 1} đến ${from + rows.length} trong tổng số ${matched.length} kết quả`
              : 'Không có ấn phẩm phù hợp'}
          </p>
          <form
            className="sd-search"
            role="search"
            onSubmit={(e) => {
              e.preventDefault()
              search(keyword)
            }}
          >
            <AppSearch
              aria-label="Tìm kiếm ấn phẩm"
              placeholder="Tìm kiếm ấn phẩm..."
              value={keyword}
              onChange={(value) => {
                setKeyword(value)
                if (!value) search('')
              }}
              onSearch={search}
            />
            <AppButton type="submit" className="sd-web" leadingIcon={<SearchOutlined />} label="Tìm" />
          </form>
        </div>

        {/* Web: bảng, cột Ngày ban hành bấm để đổi chiều sắp xếp. */}
        <table className="sd-table sd-web">
          <thead>
            <tr>
              <th scope="col">Ảnh ấn phẩm</th>
              <th scope="col" aria-sort={newestFirst ? 'descending' : 'ascending'}>
                <button
                  type="button"
                  onClick={() => {
                    setNewestFirst((v) => !v)
                    setPage(1)
                  }}
                >
                  Ngày ban hành <SwapOutlined rotate={90} aria-hidden />
                </button>
              </th>
              <th scope="col">Tiêu đề</th>
              <th scope="col">Tải về</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => (
              <tr key={p.id}>
                <td>
                  <span className={`sd-cover is-${p.tone}`} aria-hidden>
                    <FileOutlined />
                  </span>
                </td>
                <td>{p.date}</td>
                <td>
                  <Link href={publicationPath(supplier.slug, p.slug)} className="sd-pub-title">
                    {p.title}
                  </Link>
                </td>
                <td>
                  <AppButton variant="danger-outline" className="sd-pdf" leadingIcon={<FilePdfOutlined />} label="PDF" onClick={download} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Điện thoại: mỗi ấn phẩm một thẻ. */}
        <ul className="sd-list sd-mobile">
          {matched.slice(0, shown).map((p) => (
            <li key={p.id}>
              <span className={`sd-cover is-${p.tone}`} aria-hidden>
                <FileOutlined />
              </span>
              <div>
                <h3>
                  <Link href={publicationPath(supplier.slug, p.slug)}>{p.title}</Link>
                </h3>
                <p>Ban hành {p.date}</p>
                <AppButton variant="danger-outline" size="sm" className="sd-pdf" leadingIcon={<FilePdfOutlined />} label="Tải PDF" onClick={download} />
              </div>
            </li>
          ))}
        </ul>
        {!matched.length && <p className="sd-empty sd-mobile">Không có ấn phẩm phù hợp.</p>}
        {shown < matched.length && (
          <AppButton
            variant="primary-outline"
            block
            className="sd-mobile sd-load-more"
            label="Tải thêm ấn phẩm"
            onClick={() => setShown((n) => n + MOBILE_STEP)}
          />
        )}

        <div className="sd-footer sd-web">
          <span>
            Trang {current}/{pages}
          </span>
          {matched.length > PAGE_SIZE && (
            <AppPagination total={matched.length} pageIndex={current} pageSize={PAGE_SIZE} showTotal={false} showJump={false} onChange={(p) => setPage(p)} />
          )}
        </div>
      </SectionCard>
    </div>
  )
}
