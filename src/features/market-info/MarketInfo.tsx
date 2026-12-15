'use client'

/**
 * Nội dung trang "Thông tin thị trường, ngành hàng" (Figma web + điện thoại): ô tìm kiếm, Báo cáo nổi bật,
 * Nhà cung cấp, Báo cáo ngành, Báo cáo thị trường, Báo cáo mới công bố.
 * - Carousel: máy tính mỗi trang 3 báo cáo / 5 nhà cung cấp; điện thoại cuộn từng thẻ (cùng render, CSS chọn bản).
 * - Tìm kiếm lọc theo tên (không dấu), áp dụng khi bấm "Tìm kiếm" / Enter.
 * Thẻ nhà cung cấp dẫn sang chi tiết (features/market-info/SupplierDetail).
 * Ô Báo cáo ngành / Báo cáo thị trường, "Xem tất cả" của hai khối đó và "Tìm nâng cao" dẫn sang trang danh sách báo cáo
 * (features/market-info/ReportList).
 * ponytail: chưa có trang chi tiết báo cáo nổi bật / mới công bố và "Xem tất cả" của các khối còn lại chưa dẫn đi đâu.
 */

import { useState } from 'react'
import Link from 'next/link'
import { INDUSTRY_REPORTS_PATH, MARKET_REPORTS_PATH, supplierPath } from '@/core/services/market-info'
import {
  ClockCircleOutlined,
  DownloadOutlined,
  EyeOutlined,
  FileOutlined,
  FilterOutlined,
  SearchOutlined,
  UserOutlined,
} from '@ant-design/icons'
import { AppButton } from '@/shared/components/ui/AppButton'
import { AppSearch } from '@/shared/components/ui/AppSearch'
import { CarouselDots } from '@/shared/components/ui/CarouselDots'
import { SectionCard } from '@/shared/components/ui/SectionCard'
import { MarketIcon } from '@/features/market-info/MarketIcons'
import { normalizeText } from '@/core/utils/helpers/slugify'
import type { MarketInfo as Data, MarketTile } from '@/core/types/market-info'

const chunk = <T,>(list: T[], size: number) =>
  Array.from({ length: Math.ceil(list.length / size) }, (_, i) => list.slice(i * size, (i + 1) * size))

/** Figma điện thoại chỉ liệt kê 3 báo cáo mới, phần còn lại nằm sau nút "Xem thêm báo cáo". */
const MOBILE_LATEST = 3

const allLink = (
  <span className="section-card-more">
    <span className="mk-web">Xem tất cả</span>
    <span className="mk-mobile">Tất cả</span> →
  </span>
)

/** "Xem tất cả" của khối Báo cáo ngành / Báo cáo thị trường dẫn sang trang danh sách tương ứng. */
const listLink = (href: string) => (
  <Link href={href} className="section-card-more">
    <span className="mk-web">Xem tất cả</span>
    <span className="mk-mobile">Tất cả</span> →
  </Link>
)

const empty = <p className="mk-empty">Không có kết quả phù hợp.</p>

function Featured({ item }: { item: Data['featured'][number] }) {
  return (
    <article className="mk-featured">
      <span>NỔI BẬT</span>
      <h3>{item.title}</h3>
      <p>
        {item.org} · {item.date}
      </p>
    </article>
  )
}

function Supplier({ item }: { item: Data['suppliers'][number] }) {
  return (
    // Thẻ là liên kết sang trang chi tiết nhà cung cấp (Figma: bấm vào thẻ để xem).
    <Link href={supplierPath(item.slug)} className="mk-supplier">
      <b style={{ background: item.color }} aria-hidden>
        {item.initials}
      </b>
      <h3>{item.name}</h3>
    </Link>
  )
}

/** `hrefOf`: có thì ô là liên kết (Báo cáo ngành dẫn sang trang lọc theo lĩnh vực), không thì ô tĩnh. */
function Tiles({ tiles, className, hrefOf }: { tiles: MarketTile[]; className: string; hrefOf?: (label: string) => string }) {
  return (
    <ul className={`mk-tiles ${className}`}>
      {tiles.map((tile) => (
        <li key={tile.label}>
          {hrefOf ? (
            <Link href={hrefOf(tile.label)}>
              <span>
                <MarketIcon name={tile.icon} />
              </span>
              <h3>{tile.label}</h3>
            </Link>
          ) : (
            <>
              <span>
                <MarketIcon name={tile.icon} />
              </span>
              <h3>{tile.label}</h3>
            </>
          )}
        </li>
      ))}
    </ul>
  )
}

export function MarketInfo({ data }: { data: Data }) {
  const [keyword, setKeyword] = useState('')
  const [query, setQuery] = useState('')
  const [showAll, setShowAll] = useState(false)

  const needle = normalizeText(query.trim())
  const match = (text: string) => !needle || normalizeText(text).includes(needle)
  const featured = data.featured.filter((r) => match(`${r.title} ${r.org}`))
  const suppliers = data.suppliers.filter((s) => match(s.name))
  const industries = data.industries.filter((t) => match(t.label))
  const markets = data.markets.filter((t) => match(t.label))
  const latest = data.latest.filter((r) => match(`${r.title} ${r.org}`))
  const featuredPages = chunk(featured, 3)
  const supplierPages = chunk(suppliers, 5)
  const advancedHref = `${INDUSTRY_REPORTS_PATH}?tab=nang-cao`

  return (
    <div className="container mk-body">
      <form
        className="mk-search"
        role="search"
        onSubmit={(e) => {
          e.preventDefault()
          setQuery(keyword)
        }}
      >
        <h2>Tìm kiếm thông tin thị trường, ngành hàng</h2>
        <AppSearch
          aria-label="Tên báo cáo, nhà cung cấp, lĩnh vực"
          placeholder="Nhập tên báo cáo, nhà cung cấp, lĩnh vực..."
          value={keyword}
          onChange={(value) => {
            setKeyword(value)
            if (!value) setQuery('')
          }}
          onSearch={setQuery}
        />
        <AppButton type="submit" className="mk-web" leadingIcon={<SearchOutlined />} label="Tìm kiếm" />
        <AppButton variant="primary-outline" className="mk-web" leadingIcon={<FilterOutlined />} label="Tìm nâng cao" href={advancedHref} />
        <AppButton className="mk-mobile mk-filter" leadingIcon={<FilterOutlined />} aria-label="Tìm nâng cao" href={advancedHref} />
      </form>

      <SectionCard title="Báo cáo nổi bật" className="mk-card" extra={allLink}>
        {!featured.length && empty}
        <div className="mk-web">
          <div id="mk-featured" className="mk-track">
            {featuredPages.map((page, i) => (
              <div key={i} className="mk-slide is-3">
                {page.map((item) => (
                  <Featured key={item.id} item={item} />
                ))}
              </div>
            ))}
          </div>
          {featuredPages.length > 1 && <CarouselDots key={featuredPages.length} targetId="mk-featured" count={featuredPages.length} className="mk-dots" />}
        </div>
        <div className="mk-mobile">
          <div id="mk-featured-m" className="mk-track is-peek">
            {featured.slice(0, 3).map((item) => (
              <Featured key={item.id} item={item} />
            ))}
          </div>
          {featured.length > 1 && (
            <CarouselDots key={featured.length} targetId="mk-featured-m" count={Math.min(featured.length, 3)} className="mk-dots" />
          )}
        </div>
      </SectionCard>

      <SectionCard title="Nhà cung cấp" className="mk-card" extra={allLink}>
        {!suppliers.length && empty}
        <div className="mk-web">
          <div id="mk-suppliers" className="mk-track">
            {supplierPages.map((page, i) => (
              <div key={i} className="mk-slide is-5">
                {page.map((item) => (
                  <Supplier key={item.id} item={item} />
                ))}
              </div>
            ))}
          </div>
          {supplierPages.length > 1 && <CarouselDots key={supplierPages.length} targetId="mk-suppliers" count={supplierPages.length} className="mk-dots" />}
        </div>
        <div className="mk-mobile mk-track is-row">
          {suppliers.slice(0, 5).map((item) => (
            <Supplier key={item.id} item={item} />
          ))}
        </div>
      </SectionCard>

      <SectionCard title="Báo cáo ngành" className="mk-card" extra={listLink(INDUSTRY_REPORTS_PATH)}>
        {industries.length ? (
          <Tiles tiles={industries} className="is-5" hrefOf={(label) => `${INDUSTRY_REPORTS_PATH}?linh-vuc=${encodeURIComponent(label)}`} />
        ) : (
          empty
        )}
      </SectionCard>

      <SectionCard title="Báo cáo thị trường" className="mk-card" extra={listLink(MARKET_REPORTS_PATH)}>
        {markets.length ? (
          <Tiles tiles={markets} className="is-6" hrefOf={(label) => `${MARKET_REPORTS_PATH}?linh-vuc=${encodeURIComponent(label)}`} />
        ) : (
          empty
        )}
      </SectionCard>

      <SectionCard title="Báo cáo mới công bố" className="mk-card" extra={allLink}>
        {!latest.length && empty}
        <ul className={`mk-latest${showAll ? ' is-all' : ''}`}>
          {latest.map((item) => (
            <li key={item.id}>
              <span className={`mk-cover is-${item.tone}`} aria-hidden>
                <FileOutlined />
              </span>
              <div>
                <h3 title={item.title}>{item.title}</h3>
                <p>
                  <ClockCircleOutlined aria-hidden /> {item.date}
                </p>
                <p>
                  <UserOutlined aria-hidden /> {item.org}
                </p>
                <p className="mk-mobile">
                  <EyeOutlined aria-label="Lượt xem" /> {item.views} <DownloadOutlined aria-label="Lượt tải" /> {item.downloads}
                </p>
              </div>
            </li>
          ))}
        </ul>
        {!showAll && latest.length > MOBILE_LATEST && (
          <AppButton variant="primary-outline" block className="mk-mobile mk-more" label="Xem thêm báo cáo" onClick={() => setShowAll(true)} />
        )}
      </SectionCard>
    </div>
  )
}
