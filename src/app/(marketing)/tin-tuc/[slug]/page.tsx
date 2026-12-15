/**
 * Trang "/tin-tuc/[slug]": chi tiết tin cho Bạn đọc (ảnh "02 – Chi tiết tin – Desktop 1440", "04 – Chi tiết tin – Mobile 390").
 * Breadcrumb "Trang chủ › Tin tức › Chi tiết" + "‹ Quay lại danh sách" → 2 cột:
 * - Trái: thẻ bài (nhãn chuyên mục, h1, ngày · nguồn · lượt xem, nút Facebook / Zalo / Sao chép link / In, ảnh bìa + chú thích,
 *   đoạn dẫn khung xanh, Mục lục bài viết (chỉ điện thoại, như ảnh mobile), thân bài, Tài liệu đính kèm, Từ khóa)
 *   rồi "Tin liên quan" (máy tính 3 thẻ dọc, điện thoại thẻ ngang).
 * - Phải: Chuyên mục (ảnh mobile không có → ẩn trên điện thoại), Tin mới nhất, Tin nổi bật.
 * Tin viết tay prerender lúc build; tin mẫu sinh thêm render khi mở (dynamicParams mặc định bật). JSON-LD Article.
 */

import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import {
  formatNewsDate,
  getNewsDetail,
  getNewsHighlights,
  getRelatedNews,
  headingId,
  NEWS_PATH,
  PRERENDER_NEWS_SLUGS,
} from '@/core/services/news'
import { absoluteUrl, buildMetadata } from '@/core/utils/helpers/seo-metadata'
import { articleSchema } from '@/core/utils/helpers/seo-schema'
import { Breadcrumb } from '@/shared/components/seo/Breadcrumb'
import { JsonLd } from '@/shared/components/seo/JsonLd'
import { FileList } from '@/shared/components/ui/FileList'
import { MobileAppBar } from '@/shared/components/ui/MobileAppBar'
import { ShareButtons } from '@/shared/components/ui/ShareButtons'
import { SvgIcon } from '@/shared/components/ui/SvgIcon'
import { CategoryBox, KeywordList, NewsMiniCard, NewsTag, NewsThumb, SideNewsBox } from '@/features/tin-tuc/NewsParts'

type Props = { params: Promise<{ slug: string }> }

export const revalidate = 3600

export function generateStaticParams() {
  return PRERENDER_NEWS_SLUGS.map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const news = await getNewsDetail(slug)
  if (!news) notFound()
  return buildMetadata({
    title: news.title,
    description: news.summary,
    path: `${NEWS_PATH}/${slug}`,
    image: news.image,
    article: { publishedTime: news.publishedAt, authors: [news.source] },
  })
}

export default async function NewsDetailPage({ params }: Props) {
  const { slug } = await params
  const [news, related, hl] = await Promise.all([getNewsDetail(slug), getRelatedNews(slug), getNewsHighlights()])
  if (!news) notFound()
  const path = `${NEWS_PATH}/${slug}`
  const toc = news.body.filter((b) => b.type === 'h2')

  return (
    <div className="page-full tt-page tt-detail-page">
      <MobileAppBar title="Tin tức" backHref={NEWS_PATH} />
      <div className="container tt-detail">
        <Breadcrumb
          items={[
            { name: 'Trang chủ', path: '/' },
            { name: 'Tin tức', path: NEWS_PATH },
            // Ảnh thiết kế ghi "Chi tiết" ở mục cuối thay vì tên bài (tên bài đã là h1 ngay dưới).
            { name: 'Chi tiết', path },
          ]}
        />
        <Link href={NEWS_PATH} className="tt-back">
          <SvgIcon name="chevron-left" size={16} /> Quay lại danh sách
        </Link>

        <div className="tt-layout">
          <div className="tt-main">
            <article className="tt-article">
              <NewsTag>{news.category}</NewsTag>
              <h1 className="tt-article-title">{news.title}</h1>
              <p className="tt-article-meta">
                <span>
                  <SvgIcon name="calendar-14" size={14} />
                  <time dateTime={news.publishedAt}>{formatNewsDate(news.publishedAt)}</time>
                </span>
                <span>Nguồn: {news.source}</span>
                <span>
                  <SvgIcon name="eye-14" size={14} />
                  {news.views.toLocaleString('vi-VN')} lượt xem
                </span>
              </p>
              <ShareButtons url={absoluteUrl(path)} variant="outline" withPrint />

              <figure className="tt-figure">
                <NewsThumb item={news} className="tt-cover" />
                <figcaption>{news.coverCaption}</figcaption>
              </figure>
              <p className="tt-lead">{news.lead}</p>

              {toc.length > 0 && (
                <nav className="tt-toc" aria-labelledby="tt-toc-title">
                  <h2 id="tt-toc-title" className="tt-box-title">
                    Mục lục bài viết
                  </h2>
                  <ol>
                    {toc.map((h) => (
                      <li key={h.text}>
                        <a href={`#${headingId(h.text)}`}>{h.text}</a>
                      </li>
                    ))}
                  </ol>
                </nav>
              )}

              <div className="tt-body">
                {news.body.map((b, i) => {
                  switch (b.type) {
                    case 'h2':
                      return (
                        <h2 key={i} id={headingId(b.text)}>
                          {b.text}
                        </h2>
                      )
                    case 'quote':
                      return <blockquote key={i}>{b.text}</blockquote>
                    case 'ul':
                      return (
                        <ul key={i}>
                          {b.items.map((t) => (
                            <li key={t}>{t}</li>
                          ))}
                        </ul>
                      )
                    case 'image':
                      return (
                        <figure key={i} className="tt-figure">
                          <NewsThumb item={{ image: b.src, title: b.caption }} className="tt-body-img" />
                          <figcaption>{b.caption}</figcaption>
                        </figure>
                      )
                    default:
                      return <p key={i}>{b.text}</p>
                  }
                })}
              </div>

              {news.files.length > 0 && (
                <section aria-labelledby="tt-files-title">
                  <h2 id="tt-files-title" className="tt-sec-title tt-sec-title-sm">
                    Tài liệu đính kèm
                  </h2>
                  <FileList
                    icon={<SvgIcon name="file-18" size={18} />}
                    downloadIcon={<SvgIcon name="download-18" size={18} />}
                    files={news.files.map((f) => ({ name: f.name, href: f.href, meta: `${f.size} · PDF mẫu` }))}
                  />
                </section>
              )}

              <section aria-labelledby="tt-kw-title">
                <h2 id="tt-kw-title" className="tt-sec-title tt-sec-title-sm">
                  Từ khóa
                </h2>
                <KeywordList keywords={news.keywords} />
              </section>
            </article>

            {related.length > 0 && (
              <section className="tt-related" aria-labelledby="tt-related-title">
                <h2 id="tt-related-title" className="tt-sec-title">
                  Tin liên quan
                </h2>
                <ul>
                  {related.map((n) => (
                    <li key={n.slug}>
                      <NewsMiniCard item={n} summary />
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>

          <aside className="tt-aside">
            <CategoryBox total={hl.total} counts={hl.categoryCounts} className="tt-desktop-only" />
            <SideNewsBox title="Tin mới nhất" items={hl.sideLatest.filter((n) => n.slug !== slug)} absolute />
            <SideNewsBox title="Tin nổi bật" items={hl.sideHighlight.filter((n) => n.slug !== slug)} />
          </aside>
        </div>
      </div>
      <JsonLd
        data={articleSchema(
          {
            slug,
            title: news.title,
            description: news.summary,
            content: [],
            author: news.source,
            publishedAt: news.publishedAt,
            image: news.image,
          },
          path,
        )}
      />
    </div>
  )
}
