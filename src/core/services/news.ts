/**
 * Tin tức cho Bạn đọc (/tin-tuc, /tin-tuc/[slug]): dữ liệu mẫu theo ảnh thiết kế "Danh sách tin" / "Chi tiết tin"
 * (web 1440, mobile 390). Dùng ở app/(marketing)/tin-tuc, features/tin-tuc, sitemap.
 * - NEWS: các tin viết tay theo ảnh + tin sinh thêm cho đủ số lượng từng chuyên mục (ảnh ghi 184, 256...).
 * - Các khối biên tập (Tin nổi bật, Tin xem nhiều, cột phải trang chi tiết) chọn theo slug như CMS ghim bài.
 * - "x tháng trước" tính lúc render phía server (trang revalidate theo giờ), không tính ở client để tránh lệch hydrate.
 * Khi có API: thay phần thân các hàm get* bằng api.getList/getDetail, giữ nguyên kiểu trả về.
 */

import { slugify } from '@/core/utils/helpers/slugify'

export const NEWS_PATH = '/tin-tuc'

/** Khối nội dung bài viết; h2 có id để "Mục lục bài viết" (điện thoại) nhảy tới. */
export type NewsBlock =
  | { type: 'p'; text: string }
  | { type: 'h2'; text: string }
  | { type: 'quote'; text: string }
  | { type: 'ul'; items: string[] }
  | { type: 'image'; caption: string; src?: string }

export type NewsFile = { name: string; size: string; href: string }

export type NewsItem = {
  slug: string
  title: string
  /** Mô tả ngắn ở thẻ danh sách + meta description. */
  summary: string
  /** Chuyên mục hiển thị trên nhãn (có thể ngoài danh sách chuyên mục lọc, vd "Chuyển đổi số"). */
  category: string
  /** Lĩnh vực, dùng cho bộ lọc "Lĩnh vực". */
  field: string
  /** YYYY-MM-DD. */
  publishedAt: string
  views: number
  image?: string
  keywords: string[]
}

export type NewsDetail = NewsItem & {
  source: string
  /** Đoạn dẫn in đậm trong khung xanh dưới ảnh bìa. */
  lead: string
  coverCaption: string
  body: NewsBlock[]
  files: NewsFile[]
}

/** Chuyên mục lọc (chip + ô "Chuyên mục" + khối "Chuyên mục"), đúng thứ tự ảnh thiết kế. */
export const NEWS_CATEGORIES = [
  'Chuyển đổi kép',
  'Hỗ trợ doanh nghiệp',
  'Chính sách hỗ trợ',
  'Hợp tác quốc tế',
  'Đào tạo',
  'Sự kiện',
  'Thông báo',
] as const

export const NEWS_FIELDS = [
  'Chuyển đổi số',
  'Tài chính – tín dụng',
  'Thương mại – xúc tiến',
  'Khoa học – công nghệ',
  'Nguồn nhân lực',
  'Môi trường – phát triển bền vững',
]

/** Từ khoá nổi bật (cột phải danh sách); bấm vào thì tìm theo từ khoá. */
export const NEWS_TOP_KEYWORDS = [
  'doanh nghiệp nhỏ và vừa',
  'chuyển đổi số',
  'công nghệ thông tin',
  'đổi mới sáng tạo',
  'chuyển đổi kép',
  'kết nối kinh doanh',
  'ESG',
]

/** Link danh sách đã lọc sẵn, dùng ở khối Chuyên mục / Từ khóa (trang chi tiết dẫn về danh sách). */
export const newsCategoryHref = (category?: string) =>
  category ? `${NEWS_PATH}?chuyen-muc=${slugify(category)}` : NEWS_PATH
export const newsKeywordHref = (keyword: string) => `${NEWS_PATH}?q=${encodeURIComponent(keyword)}`
export const categoryFromSlug = (slug?: string) => NEWS_CATEGORIES.find((c) => slugify(c) === slug)

// Thân bài minh hoạ dùng chung cho tin mẫu (ảnh thiết kế ghi rõ "minh hoạ bố cục bài viết").
const SAMPLE_BODY: NewsBlock[] = [
  {
    type: 'p',
    text: 'Doanh nghiệp nhỏ và vừa có thể từng bước ứng dụng công nghệ vào hoạt động sản xuất, kinh doanh. Nội dung dưới đây là minh họa bố cục bài viết, không phải thông báo chính sách chính thức.',
  },
  { type: 'h2', text: '1. Chuyển đổi số: động lực mới cho DNNVV' },
  {
    type: 'p',
    text: 'Chuyển đổi số giúp doanh nghiệp tối ưu quy trình, tiết giảm chi phí, nâng cao năng suất và khả năng thích ứng với biến động thị trường. Việc ứng dụng nền tảng số trong quản trị, tài chính, marketing và chuỗi cung ứng mang lại cơ hội cải thiện hiệu quả hoạt động.',
  },
  { type: 'quote', text: 'Chuyển đổi số cần xuất phát từ nhu cầu thực tế và khả năng triển khai của từng doanh nghiệp.' },
  { type: 'h2', text: '2. Các chương trình hỗ trợ nổi bật' },
  {
    type: 'p',
    text: 'Doanh nghiệp có thể tìm hiểu các chương trình tư vấn, đào tạo kỹ năng số, giải pháp quản trị và kết nối chuyên gia. Thông tin về điều kiện tham gia cần được đối chiếu với từng chương trình công bố trên Cổng thông tin.',
  },
  {
    type: 'ul',
    items: [
      'Tư vấn đánh giá hiện trạng và xây dựng lộ trình chuyển đổi số.',
      'Đào tạo kỹ năng số cho đội ngũ quản lý và nhân sự.',
      'Kết nối giải pháp công nghệ phù hợp.',
    ],
  },
  { type: 'image', caption: 'Minh họa ứng dụng công nghệ số trong quản trị doanh nghiệp.' },
  { type: 'h2', text: '3. Khuyến nghị cho doanh nghiệp' },
  {
    type: 'p',
    text: 'Doanh nghiệp nên chủ động đánh giá mức độ sẵn sàng, xác định nhu cầu ưu tiên và lựa chọn giải pháp phù hợp với quy mô, nguồn lực. Việc tham gia các chương trình hỗ trợ giúp doanh nghiệp tiếp cận kiến thức và nguồn lực cần thiết.',
  },
]

const SAMPLE_FILES: NewsFile[] = [
  { name: 'Hướng dẫn chuyển đổi số cho DNNVV.pdf', size: '2,4 MB', href: '#' },
  { name: 'Danh mục giải pháp số khuyến nghị.pdf', size: '1,8 MB', href: '#' },
]

type Seed = Omit<NewsItem, 'slug' | 'keywords' | 'field'> & { keywords?: string[]; field?: string }

// Tin viết tay theo ảnh thiết kế (tiêu đề, chuyên mục, ngày, mô tả). Ngày "x tháng trước" quy đổi từ ngày 15/12/2026.
const SEEDS: Seed[] = [
  {
    title: 'Bộ nhận diện Ngày Chuyển đổi số quốc gia năm 2026',
    summary: 'Thông tin nổi bật được giới thiệu tại Cổng thông tin doanh nghiệp nhỏ và vừa.',
    category: 'Chuyển đổi số',
    publishedAt: '2026-10-09',
    views: 2140,
  },
  {
    title: 'Doanh nghiệp nhỏ và vừa đẩy mạnh chuyển đổi số, nâng cao năng lực cạnh tranh trong năm 2026',
    summary: 'Chuyển đổi số là một giải pháp quan trọng giúp doanh nghiệp nhỏ và vừa tối ưu vận hành, nâng cao hiệu quả quản trị và mở rộng thị trường.',
    category: 'Chuyển đổi số',
    publishedAt: '2026-10-09',
    views: 1320,
  },
  {
    title: 'Thông báo mời báo giá chi phí thẩm định giá tài sản',
    summary: 'Cục mời các đơn vị thẩm định giá gửi báo giá chi phí thẩm định giá tài sản.',
    category: 'Thông báo',
    field: 'Tài chính – tín dụng',
    publishedAt: '2026-09-25',
    views: 640,
  },
  {
    title: 'RECAP: Doanh nghiệp của bạn đã sẵn sàng cho giải thưởng?',
    summary: 'Nhìn lại buổi chia sẻ kinh nghiệm chuẩn bị hồ sơ tham gia giải thưởng.',
    category: 'Hoạt động',
    publishedAt: '2026-07-30',
    views: 815,
  },
  {
    title: 'RECAP buổi khởi động và hướng dẫn tham gia giải thưởng',
    summary: 'Tổng hợp nội dung buổi khởi động và hướng dẫn tham gia giải thưởng.',
    category: 'Chuyển đổi kép',
    publishedAt: '2026-07-24',
    views: 902,
  },
  {
    title: 'Sự kiện trực tuyến: Khởi động và hướng dẫn tham gia Giải thưởng Sáng kiến Chuyển đổi kép',
    summary: 'Sự kiện trực tuyến giới thiệu thể lệ và hướng dẫn tham gia giải thưởng.',
    category: 'Sự kiện',
    publishedAt: '2026-07-17',
    views: 733,
  },
  {
    title: 'Thông báo về việc bán thanh lý tài sản, công cụ, dụng cụ theo hình thức chỉ định',
    summary: 'Thông tin về việc bán thanh lý tài sản, công cụ, dụng cụ theo hình thức chỉ định.',
    category: 'Thông báo',
    field: 'Tài chính – tín dụng',
    publishedAt: '2026-11-12',
    views: 410,
  },
  {
    title: 'Thông tin tới doanh nghiệp, hiệp hội về Triển lãm Halal OIC Istanbul năm 2026',
    summary: 'Thông tin về triển lãm Halal và cơ hội kết nối thị trường quốc tế dành cho doanh nghiệp.',
    category: 'Sự kiện',
    field: 'Thương mại – xúc tiến',
    publishedAt: '2026-09-10',
    views: 980,
  },
  {
    title: 'Chính thức khởi động Giải thưởng Sáng kiến Chuyển đổi kép Việt Nam 2026',
    summary: 'Tham khảo thông tin chi tiết và đăng ký tham gia chương trình dành cho DNNVV sản xuất.',
    category: 'Chuyển đổi số',
    publishedAt: '2026-07-14',
    views: 5230,
  },
  {
    title: 'CALL FOR INTEREST: Dự án Trung tâm Chuyển đổi kép',
    summary: 'Chuyển đổi số và đổi mới sáng tạo nhằm bảo vệ môi trường và khí hậu tại Việt Nam.',
    category: 'Dự án',
    field: 'Môi trường – phát triển bền vững',
    publishedAt: '2026-07-08',
    views: 760,
  },
  {
    title: 'Việt Nam - Canada ra mắt quỹ tài chính đối ứng',
    summary: 'Cơ hội huy động nguồn lực từ các quỹ đầu tư tư nhân cho doanh nghiệp.',
    category: 'Hợp tác quốc tế',
    field: 'Tài chính – tín dụng',
    publishedAt: '2026-07-03',
    views: 1180,
  },
  {
    title: 'Cơ hội dành cho DNNVV sản xuất trên hành trình chuyển đổi kép',
    summary: 'Thông tin về chương trình hỗ trợ doanh nghiệp sản xuất trong quá trình chuyển đổi.',
    category: 'Chuyển đổi kép',
    publishedAt: '2026-07-01',
    views: 4120,
  },
  {
    title: 'Thông báo về việc hỗ trợ công nghệ cho doanh nghiệp nhỏ và vừa năm 2026',
    summary: 'Thông tin về các cơ hội hỗ trợ ứng dụng công nghệ cho doanh nghiệp nhỏ và vừa.',
    category: 'Hỗ trợ doanh nghiệp',
    field: 'Khoa học – công nghệ',
    publishedAt: '2026-06-12',
    views: 1530,
  },
  {
    title: 'Phấn đấu hỗ trợ 25.000 doanh nghiệp, hộ kinh doanh, hợp tác xã kinh doanh bền vững',
    summary: 'Thông tin về định hướng hỗ trợ kinh doanh bền vững giai đoạn 2026–2030.',
    category: 'Chính sách hỗ trợ',
    field: 'Môi trường – phát triển bền vững',
    publishedAt: '2026-06-05',
    views: 1460,
  },
  {
    title: 'Bộ Tài chính nghiên cứu kinh nghiệm hỗ trợ doanh nghiệp tư nhân',
    summary: 'Nghiên cứu kinh nghiệm cải thiện môi trường kinh doanh và hỗ trợ doanh nghiệp tư nhân.',
    category: 'Hợp tác quốc tế',
    publishedAt: '2026-04-16',
    views: 690,
  },
  {
    title: 'Chương trình đào tạo: Dữ liệu và chuyển đổi kép hướng đến thị trường châu Âu',
    summary: 'Chương trình đào tạo về dữ liệu và chuyển đổi kép cho doanh nghiệp xuất khẩu sang châu Âu.',
    category: 'Đào tạo',
    field: 'Nguồn nhân lực',
    publishedAt: '2025-11-20',
    views: 3870,
  },
]

const DEFAULT_KEYWORDS = ['doanh nghiệp nhỏ và vừa', 'chuyển đổi số']

const seeded: NewsItem[] = SEEDS.map((s) => ({
  ...s,
  slug: slugify(s.title),
  field: s.field ?? 'Chuyển đổi số',
  keywords: s.keywords ?? DEFAULT_KEYWORDS,
}))

// Số tin mỗi chuyên mục theo khối "Chuyên mục" của ảnh thiết kế; phần thiếu sinh tin mẫu cũ hơn (trước 11/2025).
const CATEGORY_TOTALS: Record<(typeof NEWS_CATEGORIES)[number], number> = {
  'Chuyển đổi kép': 184,
  'Hỗ trợ doanh nghiệp': 256,
  'Chính sách hỗ trợ': 143,
  'Hợp tác quốc tế': 98,
  'Đào tạo': 76,
  'Sự kiện': 112,
  'Thông báo': 154,
}

const FILLER_TOPICS: Record<string, string[]> = {
  'Chuyển đổi kép': ['Chuyển đổi xanh và số trong doanh nghiệp sản xuất', 'Lộ trình chuyển đổi kép cho DNNVV'],
  'Hỗ trợ doanh nghiệp': ['Hỗ trợ tư vấn pháp lý cho doanh nghiệp nhỏ và vừa', 'Hỗ trợ doanh nghiệp tiếp cận thị trường'],
  'Chính sách hỗ trợ': ['Chính sách hỗ trợ tín dụng cho DNNVV', 'Hướng dẫn thực hiện chính sách hỗ trợ DNNVV'],
  'Hợp tác quốc tế': ['Hợp tác quốc tế thúc đẩy đổi mới sáng tạo', 'Kết nối doanh nghiệp với đối tác nước ngoài'],
  'Đào tạo': ['Khóa đào tạo quản trị doanh nghiệp', 'Đào tạo kỹ năng số cho người lao động'],
  'Sự kiện': ['Hội thảo kết nối doanh nghiệp', 'Diễn đàn doanh nghiệp nhỏ và vừa'],
  'Thông báo': ['Thông báo tuyển chọn doanh nghiệp tham gia chương trình', 'Thông báo kết quả lựa chọn đơn vị tư vấn'],
}

function buildFillers(): NewsItem[] {
  const out: NewsItem[] = []
  let n = 0
  for (const category of NEWS_CATEGORIES) {
    const have = seeded.filter((s) => s.category === category).length
    const topics = FILLER_TOPICS[category]
    for (let i = 1; i <= CATEGORY_TOTALS[category] - have; i++) {
      n++
      // Lùi dần từ 01/11/2025, mỗi tin cách nhau ~1 ngày, xen kẽ chuyên mục theo thứ tự sinh.
      const date = new Date(Date.UTC(2025, 10, 1) - n * 86400000 * 0.9)
      const title = `${topics[i % topics.length]} (số ${i})`
      out.push({
        slug: slugify(`${category} ${i} ${topics[i % topics.length]}`),
        title,
        summary: `Tin mẫu chuyên mục ${category.toLowerCase()} trên Cổng thông tin doanh nghiệp nhỏ và vừa.`,
        category,
        field: NEWS_FIELDS[n % NEWS_FIELDS.length],
        publishedAt: date.toISOString().slice(0, 10),
        views: 100 + ((n * 37) % 900),
        keywords: DEFAULT_KEYWORDS,
      })
    }
  }
  return out
}

const NEWS: NewsItem[] = [...seeded, ...buildFillers()].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))

const bySlug = (slug: string) => NEWS.find((n) => n.slug === slug)
const pick = (titles: string[]) => titles.map((t) => bySlug(slugify(t))).filter((n): n is NewsItem => !!n)

// Khối biên tập ghim bài (theo ảnh thiết kế).
const FEATURED = pick([
  'Bộ nhận diện Ngày Chuyển đổi số quốc gia năm 2026',
  'Thông báo mời báo giá chi phí thẩm định giá tài sản',
  'RECAP: Doanh nghiệp của bạn đã sẵn sàng cho giải thưởng?',
  'RECAP buổi khởi động và hướng dẫn tham gia giải thưởng',
  'Sự kiện trực tuyến: Khởi động và hướng dẫn tham gia Giải thưởng Sáng kiến Chuyển đổi kép',
])
const MOST_VIEWED = pick([
  'Chính thức khởi động Giải thưởng Sáng kiến Chuyển đổi kép Việt Nam 2026',
  'Cơ hội dành cho DNNVV sản xuất trên hành trình chuyển đổi kép',
  'Chương trình đào tạo: Dữ liệu và chuyển đổi kép hướng đến thị trường châu Âu',
])
// Cột phải trang chi tiết: "Tin mới nhất" và "Tin nổi bật" như ảnh "Chi tiết tin".
const SIDE_LATEST = FEATURED.slice(1, 4)
const SIDE_HIGHLIGHT = pick([
  'Chính thức khởi động Giải thưởng Sáng kiến Chuyển đổi kép Việt Nam 2026',
  'Cơ hội dành cho DNNVV sản xuất trên hành trình chuyển đổi kép',
  'Phấn đấu hỗ trợ 25.000 doanh nghiệp, hộ kinh doanh, hợp tác xã kinh doanh bền vững',
])
const RELATED_DEFAULT = pick([
  'Chính thức khởi động Giải thưởng Sáng kiến Chuyển đổi kép Việt Nam 2026',
  'Cơ hội dành cho DNNVV sản xuất trên hành trình chuyển đổi kép',
  'Thông báo về việc hỗ trợ công nghệ cho doanh nghiệp nhỏ và vừa năm 2026',
])

/** Tin trong danh sách kèm chữ thời gian tương đối ("5 tháng trước") tính sẵn ở server. */
export type NewsListItem = NewsItem & { ago: string }

/** "1 tháng trước", "1 năm trước"... so với hôm nay (theo cách ghi của ảnh thiết kế). */
export function timeAgo(iso: string, now = new Date()): string {
  const days = Math.floor((now.getTime() - new Date(`${iso}T00:00:00+07:00`).getTime()) / 86400000)
  if (days < 1) return 'Hôm nay'
  if (days < 30) return `${days} ngày trước`
  const months = Math.floor(days / 30)
  if (months < 12) return `${months} tháng trước`
  return `${Math.floor(months / 12)} năm trước`
}

/** "2026-10-09" → "09/10/2026". */
export const formatNewsDate = (iso: string) => iso.split('-').reverse().join('/')

const withAgo = (n: NewsItem): NewsListItem => ({ ...n, ago: timeAgo(n.publishedAt) })

// ponytail: dữ liệu mẫu lưu cứng; có API tin tức thì thay phần thân các hàm dưới.
export async function getNewsList(): Promise<NewsListItem[]> {
  return NEWS.map(withAgo)
}

/** Dữ liệu khối biên tập + số tin theo chuyên mục cho trang danh sách và cột phải. */
export async function getNewsHighlights() {
  return {
    featured: FEATURED.map(withAgo),
    mostViewed: MOST_VIEWED.map(withAgo),
    sideLatest: SIDE_LATEST.map(withAgo),
    sideHighlight: SIDE_HIGHLIGHT.map(withAgo),
    total: NEWS.length,
    categoryCounts: NEWS_CATEGORIES.map((c) => ({ name: c, count: NEWS.filter((n) => n.category === c).length })),
  }
}

export async function getNewsDetail(slug: string): Promise<(NewsDetail & { ago: string }) | undefined> {
  const item = bySlug(slug)
  if (!item) return undefined
  return {
    ...withAgo(item),
    source: 'Cục Phát triển doanh nghiệp tư nhân và Kinh tế tập thể (minh họa)',
    // Đoạn dẫn = mô tả ngắn của tin (tin mẫu theo ảnh "Chi tiết tin" có mô tả đúng đoạn dẫn trong ảnh).
    lead: item.summary,
    coverCaption: 'Ảnh minh họa chuyển đổi số trong doanh nghiệp nhỏ và vừa.',
    body: SAMPLE_BODY,
    files: SAMPLE_FILES,
    keywords: NEWS_TOP_KEYWORDS,
  }
}

/** Tin liên quan: cùng chuyên mục (bỏ chính nó), thiếu thì bù bằng bộ mặc định theo ảnh. */
export async function getRelatedNews(slug: string, limit = 3): Promise<NewsListItem[]> {
  const item = bySlug(slug)
  const sameCategory = item ? NEWS.filter((n) => n.category === item.category && n.slug !== slug) : []
  const pool = [...RELATED_DEFAULT, ...sameCategory].filter((n) => n.slug !== slug)
  return [...new Map(pool.map((n) => [n.slug, n])).values()].slice(0, limit).map(withAgo)
}

/** Slug các tin viết tay: prerender sẵn lúc build; tin sinh thêm render khi có người mở. */
export const PRERENDER_NEWS_SLUGS = seeded.map((s) => s.slug)

/** Chuỗi h2 → id neo cho Mục lục. */
export const headingId = (text: string) => slugify(text)
