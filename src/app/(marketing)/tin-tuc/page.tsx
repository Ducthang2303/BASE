/**
 * Trang "/tin-tuc": Tin tức cho Bạn đọc, danh sách (ảnh "01 – Danh sách tin – Desktop 1440", "03 – Danh sách tin – Mobile 390").
 * Dải đầu (h1 "Tin tức" + mô tả + biểu đồ cột trang trí) → NewsBoard (khung lọc, Tin nổi bật, Tin tức mới nhất, phân trang)
 * + cột phải: Chuyên mục, Tin xem nhiều, Từ khóa nổi bật, Đăng ký nhận bản tin (điện thoại xếp dưới danh sách).
 * Điện thoại: MobileAppBar "‹ Tin tức" + giữ dải đầu (keep-hero) như ảnh mobile.
 * ?q= và ?chuyen-muc= mở sẵn bộ lọc (khối Chuyên mục / Từ khóa ở trang chi tiết dẫn về đây).
 * Lối vào: menu "Tin tức", tab đáy "Tin tức", footer, khối Tin tức trang chủ. Dữ liệu: core/services/news.
 */

import { buildMetadata } from '@/core/utils/helpers/seo-metadata'
import {
  categoryFromSlug,
  getNewsHighlights,
  getNewsList,
  NEWS_PATH,
  NEWS_TOP_KEYWORDS,
} from '@/core/services/news'
import { MobileAppBar } from '@/shared/components/ui/MobileAppBar'
import { PageHero } from '@/shared/components/ui/PageHero'
import { HeroBars } from '@/features/van-ban-phap-luat/HeroBars'
import { NewsBoard } from '@/features/tin-tuc/NewsBoard'
import { CategoryBox, KeywordBox, MostViewedBox } from '@/features/tin-tuc/NewsParts'
import { NewsletterBox } from '@/features/tin-tuc/NewsletterBox'

const DESCRIPTION =
  'Cập nhật thông tin về hoạt động, chính sách, chương trình và cơ hội hỗ trợ doanh nghiệp nhỏ và vừa.'

export const metadata = buildMetadata({ title: 'Tin tức', description: DESCRIPTION, path: NEWS_PATH })

// Chiều cao (%) các cột biểu đồ trang trí, theo ảnh thiết kế danh sách tin.
const BARS = [80, 50, 100, 65, 82, 40]

type Props = { searchParams: Promise<{ q?: string; 'chuyen-muc'?: string }> }

export default async function NewsPage({ searchParams }: Props) {
  const [{ q, 'chuyen-muc': cat }, news, hl] = await Promise.all([searchParams, getNewsList(), getNewsHighlights()])
  const initial = { keyword: typeof q === 'string' ? q : '', category: categoryFromSlug(cat) ?? null }

  return (
    <div className="page-full keep-hero tt-page">
      <MobileAppBar title="Tin tức" backHref="/" />
      <PageHero
        title="Tin tức"
        description={DESCRIPTION}
        // Ảnh thiết kế không có breadcrumb ở dải đầu: ẩn khỏi mắt nhìn, giữ JSON-LD BreadcrumbList.
        hideBreadcrumb
        breadcrumb={[
          { name: 'Trang chủ', path: '/' },
          { name: 'Tin tức', path: NEWS_PATH },
        ]}
        aside={<HeroBars bars={BARS} />}
      />
      <div className="container tt-list">
        {/* key: bấm Chuyên mục / Từ khóa (đổi URL) thì dựng lại bảng với bộ lọc mới thay vì giữ state cũ. */}
        <NewsBoard
          key={`${initial.keyword}|${initial.category ?? ''}`}
          news={news}
          featured={hl.featured}
          initial={initial}
          aside={
            <>
              <CategoryBox total={hl.total} counts={hl.categoryCounts} />
              <MostViewedBox items={hl.mostViewed} />
              <KeywordBox title="Từ khóa nổi bật" keywords={NEWS_TOP_KEYWORDS} />
              <NewsletterBox />
            </>
          }
        />
      </div>
    </div>
  )
}
