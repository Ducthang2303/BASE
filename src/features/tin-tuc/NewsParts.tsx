/**
 * Mảnh giao diện dùng chung của Tin tức cho Bạn đọc (/tin-tuc, /tin-tuc/[slug]), HTML thuần → dùng được ở cả
 * Server Component (trang chi tiết) lẫn NewsBoard (client):
 * - NewsThumb (ảnh / khối gradient giữ chỗ có icon ảnh), NewsTag (nhãn chuyên mục), NewsDate (icon lịch + chữ).
 * - Khối cột phải: CategoryBox (Chuyên mục + số tin), MostViewedBox (Tin xem nhiều, đánh số), KeywordBox (Từ khóa),
 *   SideNewsBox (danh sách có ảnh nhỏ: "Tin mới nhất" / "Tin nổi bật" ở trang chi tiết).
 * - NewsMiniCard: thẻ dọc (ảnh trên, chữ dưới) cho "Tin nổi bật" ô nhỏ và "Tin liên quan".
 * Kiểu CSS: tiền tố .tt-* trong globals.css (mục "Tin tức cho Bạn đọc").
 */

import Image from 'next/image'
import Link from 'next/link'
import { SvgIcon } from '@/shared/components/ui/SvgIcon'
import {
  formatNewsDate,
  newsCategoryHref,
  newsKeywordHref,
  NEWS_PATH,
  type NewsListItem,
} from '@/core/services/news'

export const newsHref = (slug: string) => `${NEWS_PATH}/${slug}`

/** Ảnh tin; chưa có ảnh thì khối gradient xanh nhạt + icon ảnh như thiết kế. */
export function NewsThumb({ item, className = '' }: { item: Pick<NewsListItem, 'image' | 'title'>; className?: string }) {
  return (
    <div className={`tt-thumb ${className}`}>
      {item.image ? (
        <Image src={item.image} alt={item.title} fill sizes="(max-width: 860px) 100vw, 400px" />
      ) : (
        <SvgIcon name="image-32" size={32} />
      )}
    </div>
  )
}

export function NewsTag({ children }: { children: React.ReactNode }) {
  return <span className="tt-tag">{children}</span>
}

/** Dòng ngày: `absolute` hiện DD/MM/YYYY (Tin nổi bật, Tin mới nhất), mặc định "x tháng trước". */
export function NewsDate({ item, absolute }: { item: NewsListItem; absolute?: boolean }) {
  return (
    <span className="tt-date">
      <SvgIcon name="calendar-14" size={14} />
      <time dateTime={item.publishedAt}>{absolute ? formatNewsDate(item.publishedAt) : item.ago}</time>
    </span>
  )
}

/** Khung khối cột phải: vạch đỏ + tiêu đề (giống SectionCard nhưng nền trắng phẳng như ảnh thiết kế). */
export function SideBox({ title, className = '', children }: { title: string; className?: string; children: React.ReactNode }) {
  return (
    <section className={`tt-box ${className}`}>
      <h2 className="tt-box-title">{title}</h2>
      {children}
    </section>
  )
}

/**
 * Khối "Chuyên mục": mỗi dòng là link về danh sách đã lọc theo chuyên mục (trang chi tiết cũng dùng).
 * @param active chuyên mục đang lọc (tô đậm), undefined = Tất cả.
 */
export function CategoryBox({
  total,
  counts,
  active,
  className,
}: {
  total: number
  counts: { name: string; count: number }[]
  active?: string
  className?: string
}) {
  const rows = [{ name: 'Tất cả', count: total, href: newsCategoryHref() }].concat(
    counts.map((c) => ({ ...c, href: newsCategoryHref(c.name) })),
  )
  return (
    <SideBox title="Chuyên mục" className={className}>
      <ul className="tt-cats">
        {rows.map((r) => {
          const isActive = r.name === 'Tất cả' ? !active : r.name === active
          return (
            <li key={r.name}>
              <Link href={r.href} className={isActive ? 'is-active' : undefined} aria-current={isActive || undefined}>
                <span>{r.name}</span>
                <small>{r.count}</small>
                <SvgIcon name="chevron-right-14" size={14} />
              </Link>
            </li>
          )
        })}
      </ul>
    </SideBox>
  )
}

export function MostViewedBox({ items }: { items: NewsListItem[] }) {
  return (
    <SideBox title="Tin xem nhiều">
      <ol className="tt-ranked">
        {items.map((n, i) => (
          <li key={n.slug}>
            <span className="tt-rank" aria-hidden>
              {i + 1}
            </span>
            <div>
              <Link href={newsHref(n.slug)}>{n.title}</Link>
              <small>{n.ago}</small>
            </div>
          </li>
        ))}
      </ol>
    </SideBox>
  )
}

export function KeywordBox({ title, keywords }: { title: string; keywords: string[] }) {
  return (
    <SideBox title={title} className="tt-keywords-box">
      <KeywordList keywords={keywords} />
    </SideBox>
  )
}

/** Chip từ khoá → danh sách tìm theo từ khoá. */
export function KeywordList({ keywords }: { keywords: string[] }) {
  return (
    <ul className="tt-keywords">
      {keywords.map((k) => (
        <li key={k}>
          <Link href={newsKeywordHref(k)}>{k}</Link>
        </li>
      ))}
    </ul>
  )
}

/** Danh sách ảnh nhỏ + tiêu đề + ngày (cột phải trang chi tiết). */
export function SideNewsBox({ title, items, absolute }: { title: string; items: NewsListItem[]; absolute?: boolean }) {
  return (
    <SideBox title={title}>
      <ul className="tt-side-news">
        {items.map((n) => (
          <li key={n.slug}>
            <NewsThumb item={n} className="tt-thumb-sm" />
            <div>
              <Link href={newsHref(n.slug)} className="tt-clamp-2">
                {n.title}
              </Link>
              <NewsDate item={n} absolute={absolute} />
            </div>
          </li>
        ))}
      </ul>
    </SideBox>
  )
}

/**
 * Thẻ dọc: ảnh, nhãn, tiêu đề 2 dòng, ngày, (mô tả 2 dòng).
 * @param absolute ngày dạng DD/MM/YYYY (Tin nổi bật) thay vì "x tháng trước" (Tin liên quan).
 * @param summary  hiện mô tả (Tin liên quan có, ô Tin nổi bật nhỏ không).
 */
export function NewsMiniCard({ item, absolute, summary }: { item: NewsListItem; absolute?: boolean; summary?: boolean }) {
  return (
    <article className="tt-mini">
      <NewsThumb item={item} className="tt-mini-thumb" />
      <div className="tt-mini-body">
        <NewsTag>{item.category}</NewsTag>
        <h3 className="tt-mini-title tt-clamp-2">
          <Link href={newsHref(item.slug)}>{item.title}</Link>
        </h3>
        <NewsDate item={item} absolute={absolute} />
        {summary && <p className="tt-mini-summary tt-clamp-2">{item.summary}</p>}
      </div>
    </article>
  )
}
