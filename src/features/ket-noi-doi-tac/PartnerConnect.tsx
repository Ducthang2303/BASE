'use client'

/**
 * Nội dung trang Kết nối nhà cung cấp, đối tác (ảnh "Kết nối nhà cung cấp, đối tác" web + "Mobile - ... 2").
 * - Máy tính: hàng "Thống kê kết nối doanh nghiệp" (3 số) → ô tìm + nút đỏ "Tìm kiếm" → 2 khối kêu gọi
 *   (Tham gia Kết nối doanh nghiệp | Đăng tải Nhu cầu kết nối) → 3 khối Hồ sơ DN / DN đăng tải yêu cầu / Sản phẩm,
 *   mỗi khối là carousel 3 thẻ một trang + chấm vị trí (CarouselDots).
 * - Điện thoại (≤ 860px): thống kê → 2 khối kêu gọi cạnh nhau → ô tìm + chip lọc → mỗi khối là dòng đếm + sắp xếp
 *   và danh sách 3 mục (logo, tên, nhãn, ›) trong một khung.
 * Tìm kiếm lọc cả 3 khối theo tên, nhãn, mô tả (không dấu), áp dụng khi bấm "Tìm kiếm"/Enter.
 * ponytail: chưa có trang đăng ký tham gia, đăng tải nhu cầu, chi tiết DN/sản phẩm, bộ lọc thật
 * nên các nút đó chưa dẫn đi đâu; chip "Hà Nội", "Công nghệ thông tin" chỉ để hiển thị như ảnh, bấm × để bỏ.
 */

import { useMemo, useState } from 'react'
import Link from 'next/link'
import {
  ArrowRightOutlined,
  CloseOutlined,
  FileTextOutlined,
  RightOutlined,
  SearchOutlined,
  SortAscendingOutlined,
} from '@ant-design/icons'
import { Button, Input } from 'antd'
import { normalizeText } from '@/core/utils/helpers/slugify'
import { CarouselDots } from '@/shared/components/ui/CarouselDots'
import type { ConnectItem, ConnectLogo, ConnectSection, PartnerConnectData } from '@/core/services/partner-connect'

const PER_PAGE = 3
const MOBILE_LIMIT = 3

/** Bắt tay (ảnh thiết kế vẽ icon nét mảnh; bộ icon antd không có). */
function HandshakeIcon() {
  return (
    <svg viewBox="0 0 48 32" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 10 10 4l8 4h6l-8 6c-2 1.5-1 4 1.5 3.5L24 14l12 10-3 3-3-2-2 3-3-2-2 3-3-2-2 2c-1.5 1.2-3.5.6-4-1L2 16z" />
      <path d="M46 10 38 4l-8 4M46 16l-10 8" />
    </svg>
  )
}

function Logo({ logo }: { logo?: ConnectLogo }) {
  if (!logo) return <span className="kn-thumb" aria-hidden="true" />
  return (
    <span className="kn-logo" style={{ background: logo.color }} aria-hidden="true">
      {logo.text}
    </span>
  )
}

function Tags({ tags }: { tags: string[] }) {
  return (
    <span className="kn-tags">
      {tags.map((t) => (
        <span key={t} className="kn-tag">
          {t}
        </span>
      ))}
    </span>
  )
}

function WebCard({ item, upper }: { item: ConnectItem; upper: boolean }) {
  return (
    <article className="kn-card">
      <span className="kn-card-media">
        <Logo logo={item.logo} />
      </span>
      <div className="kn-card-body">
        <h3 className={`kn-name${upper ? ' is-upper' : ''}`}>{item.name}</h3>
        <Tags tags={item.tags} />
        <p className="kn-desc">{item.description}</p>
        <span className="kn-detail">
          Xem chi tiết <ArrowRightOutlined />
        </span>
      </div>
    </article>
  )
}

function Section({ section, searching }: { section: ConnectSection; searching: boolean }) {
  const pages: ConnectItem[][] = []
  for (let i = 0; i < section.items.length; i += PER_PAGE) pages.push(section.items.slice(i, i + PER_PAGE))
  const trackId = `kn-track-${section.key}`
  const count = searching ? `${section.items.length} kết quả` : `${section.total} ${section.unit}`

  return (
    <section className="kn-section" aria-labelledby={`kn-${section.key}`}>
      <div className="kn-section-head">
        <h2 id={`kn-${section.key}`} className="kn-section-title">
          {section.title}
        </h2>
        {section.moreHref ? (
          <Link href={section.moreHref} className="kn-more">
            Xem tất cả <ArrowRightOutlined />
          </Link>
        ) : (
          <span className="kn-more">
            Xem tất cả <ArrowRightOutlined />
          </span>
        )}
      </div>

      {/* Điện thoại: dòng đếm + sắp xếp. */}
      <div className="kn-m-bar">
        <span className="kn-count">{count}</span>
        <span className="kn-sort">
          <SortAscendingOutlined /> {section.sortLabel}
        </span>
      </div>

      {section.items.length === 0 ? (
        <p className="kn-empty">Không có kết quả phù hợp.</p>
      ) : (
        <>
          {/* Máy tính: carousel 3 thẻ một trang. */}
          <div className="kn-web">
            <div id={trackId} className="kn-track">
              {pages.map((page, i) => (
                <div key={i} className="kn-slide">
                  {page.map((item) => (
                    <WebCard key={item.id} item={item} upper={section.uppercase} />
                  ))}
                </div>
              ))}
            </div>
            {pages.length > 1 && <CarouselDots key={pages.length} targetId={trackId} count={pages.length} className="kn-dots" />}
          </div>

          {/* Điện thoại: danh sách 3 mục đầu trong một khung. */}
          <ul className="kn-mlist">
            {section.items.slice(0, MOBILE_LIMIT).map((item) => (
              <li key={item.id} className="kn-mitem">
                <span className="kn-mitem-media">
                  <Logo logo={item.mobileLogo ?? item.logo} />
                </span>
                <span className="kn-mitem-body">
                  <span className={`kn-name${section.uppercase ? ' is-upper' : ''}`}>{item.name}</span>
                  <Tags tags={item.tags} />
                </span>
                <RightOutlined className="kn-mitem-arrow" aria-hidden="true" />
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}

export function PartnerConnect({ data }: { data: PartnerConnectData }) {
  const [draft, setDraft] = useState('')
  const [query, setQuery] = useState('')
  const [chips, setChips] = useState(['Hà Nội', 'Công nghệ thông tin'])

  const sections = useMemo(() => {
    const q = normalizeText(query.trim())
    if (!q) return data.sections
    const match = (it: ConnectItem) => normalizeText([it.name, it.description, ...it.tags].join(' ')).includes(q)
    return data.sections.map((s) => ({ ...s, items: s.items.filter(match) }))
  }, [data.sections, query])

  return (
    <div className="container kn-body">
      <section className="kn-stats" aria-labelledby="kn-stats-title">
        <h2 id="kn-stats-title" className="kn-stats-title">
          Thống kê kết nối doanh nghiệp
        </h2>
        <dl className="kn-stats-list">
          {data.stats.map((s) => (
            <div key={s.label} className="kn-stat">
              <dt>{s.label}</dt>
              <dd>{s.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="kn-search-wrap">
        <form
          className="kn-search"
          role="search"
          onSubmit={(e) => {
            e.preventDefault()
            setQuery(draft)
          }}
        >
          <Input
            value={draft}
            onChange={(e) => {
              setDraft(e.target.value)
              if (!e.target.value) setQuery('')
            }}
            prefix={<SearchOutlined />}
            placeholder="Tìm nhà cung cấp..."
            aria-label="Tìm nhà cung cấp, đối tác"
            allowClear
          />
          <Button htmlType="submit" type="primary" icon={<SearchOutlined />}>
            Tìm kiếm
          </Button>
        </form>
        {chips.length > 0 && (
          <div className="kn-chips">
            {chips.map((c) => (
              <button
                key={c}
                type="button"
                className="kn-chip"
                aria-label={`Bỏ lọc ${c}`}
                onClick={() => setChips((prev) => prev.filter((x) => x !== c))}
              >
                {c} <CloseOutlined />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="kn-ctas">
        <div className="kn-cta">
          <span className="kn-cta-icon">
            <HandshakeIcon />
          </span>
          <div className="kn-cta-text">
            <h2 className="kn-cta-title">
              Tham gia <span className="kn-br">Kết nối doanh nghiệp</span>
            </h2>
            <p>Đăng ký tham gia mạng lưới nhà cung cấp, đối tác trong và ngoài nước.</p>
          </div>
          <button type="button" className="kn-cta-btn">
            Đăng ký ngay <ArrowRightOutlined />
          </button>
        </div>
        <div className="kn-cta">
          <span className="kn-cta-icon">
            <FileTextOutlined />
          </span>
          <div className="kn-cta-text">
            <h2 className="kn-cta-title">
              Đăng tải <span className="kn-br">Nhu cầu kết nối</span>
            </h2>
            <p>Công bố nhu cầu tìm kiếm nhà cung cấp, đối tác phù hợp cho doanh nghiệp.</p>
          </div>
          <button type="button" className="kn-cta-btn">
            Đăng tải nhu cầu <ArrowRightOutlined />
          </button>
        </div>
      </div>

      {sections.map((s) => (
        <Section key={s.key} section={s} searching={!!query.trim()} />
      ))}
    </div>
  )
}
