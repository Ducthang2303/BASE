/**
 * Dữ liệu sự kiện doanh nghiệp, dùng chung cho:
 * - /su-kien (trang chung, Figma 580:3100): getEvents() + EVENT_STATUSES.
 * - /su-kien/danh-sach, /su-kien/cua-toi (Người dùng DNNVV, Figma 767:3246, 767:4154).
 * - /su-kien/[slug] (chi tiết, Figma 767:3627): getEventDetail().
 * Khi có API: thay phần thân getEvents()/getEventDetail() bằng api.getList/getDetail (path khai báo trong API),
 * giữ nguyên kiểu EventItem/EventDetail để các trang không phải sửa. Lọc/sắp xếp/phân trang hiện làm phía client.
 */

import { slugify } from '@/core/utils/helpers/slugify'

export type EventStatus = 'dang-dien-ra' | 'sap-dien-ra' | 'da-ket-thuc' | 'tam-hoan'
export type EventMode = 'truc-tiep' | 'truc-tuyen' | 'ket-hop'

export type EventItem = {
  /** Dùng làm URL chi tiết /su-kien/[slug]. */
  slug: string
  title: string
  summary: string
  /** Ngày bắt đầu, DD/MM/YYYY (cùng định dạng chuỗi với AppInputDate để lọc so sánh thẳng). */
  date: string
  /** Ngày kết thúc khi sự kiện kéo dài nhiều ngày. */
  endDate?: string
  /** Khung giờ "08:30 – 11:30" (nhiều ngày: giờ bắt đầu ngày đầu – giờ kết thúc ngày cuối). */
  time: string
  location: string
  mode: EventMode
  status: EventStatus
  /** Lĩnh vực (Figma: nhãn xám "Chuyển đổi số", "Tài chính – tín dụng"...). */
  topic: string
  organizer: string
  /** Sự kiện nổi bật: thẻ nền gradient xanh lá → xanh dương ở danh sách DN. */
  featured?: boolean
  views: number
  likes: number
  shares: number
  capacity: number
  registered: number
  /** Hạn đăng ký DD/MM/YYYY; chỉ sự kiện "Sắp diễn ra" còn hạn mới đăng ký được. */
  deadline: string
  /** Ảnh đại diện; không có thì hiện nền gradient giữ chỗ (như Figma). */
  image?: string
  /** Bài tổng hợp kết quả (/su-kien/tong-hop/[slug]); có thì sự kiện đã diễn ra hiện nút "Kết quả sự kiện". */
  reportSlug?: string
}

export type EventAgendaRow = { time: string; content: string; speaker: string }
export type EventDocument = { name: string; size: string; href: string }

export type EventDetail = EventItem & {
  deadlineTime: string
  audienceLabel: string
  intro: string
  audience: string[]
  agenda: EventAgendaRow[]
  documents: EventDocument[]
  contact: { email: string; person: string }
}

/** Thứ tự khối trên trang chung /su-kien và chữ của tab, theo Figma web 580:3100. */
export const EVENT_STATUSES: { value: Exclude<EventStatus, 'tam-hoan'>; label: string; title: string }[] = [
  { value: 'dang-dien-ra', label: 'Đang diễn ra', title: 'Sự kiện đang diễn ra' },
  { value: 'sap-dien-ra', label: 'Sắp diễn ra', title: 'Sự kiện sắp diễn ra' },
  { value: 'da-ket-thuc', label: 'Đã kết thúc', title: 'Sự kiện đã kết thúc' },
]

/** Chữ trên nhãn trạng thái (Figma DN dùng "Đã diễn ra" thay cho "Đã kết thúc"). */
export const EVENT_STATUS_LABELS: Record<EventStatus, string> = {
  'sap-dien-ra': 'Sắp diễn ra',
  'dang-dien-ra': 'Đang diễn ra',
  'da-ket-thuc': 'Đã diễn ra',
  'tam-hoan': 'Tạm hoãn',
}

export const EVENT_MODE_LABELS: Record<EventMode, string> = {
  'truc-tiep': 'Trực tiếp',
  'truc-tuyen': 'Trực tuyến',
  'ket-hop': 'Kết hợp',
}

export const EVENT_TOPICS = [
  'Chuyển đổi số',
  'Tài chính – tín dụng',
  'Kết nối thị trường',
  'Chính sách – pháp luật',
  'Khởi nghiệp',
  'Đào tạo – quản trị',
]

const CUC = 'Cục Phát triển doanh nghiệp tư nhân và kinh tế tập thể'
export const EVENT_ORGANIZERS = [CUC, 'Trung tâm Hỗ trợ DNNVV phía Nam', 'Hiệp hội DNNVV Việt Nam']

// ---------- Hàm ngày dùng chung (chuỗi DD/MM/YYYY, không phụ thuộc múi giờ) ----------

const WEEKDAYS = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy']

function toDate(d: string) {
  const [day, month, year] = d.split('/').map(Number)
  return new Date(year, month - 1, day)
}

/** "18/12/2026" -> "20261218": so sánh chuỗi theo thời gian. */
export const dateKey = (d: string) => d.split('/').reverse().join('')

/** "18/12/2026" -> "Thứ Sáu". */
export const weekday = (d: string) => WEEKDAYS[toDate(d).getDay()]

function addDays(d: string, days: number) {
  const date = toDate(d)
  date.setDate(date.getDate() + days)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}`
}

/**
 * Dòng thời gian theo Figma: "08:30 – 11:30 · Thứ Sáu, 18/12/2026";
 * nhiều ngày: "08:00 10/12 – 17:00 11/12/2026".
 */
export function formatEventTime(e: Pick<EventItem, 'date' | 'endDate' | 'time'>) {
  if (!e.endDate) return `${e.time} · ${weekday(e.date)}, ${e.date}`
  const [start, end] = e.time.split('–').map((s) => s.trim())
  return `${start} ${e.date.slice(0, 5)} – ${end} ${e.endDate}`
}

/** Còn đăng ký được không: chỉ sự kiện sắp diễn ra, còn hạn (so với hôm nay) và còn chỗ. */
export function canRegister(e: EventItem, today: string) {
  return e.status === 'sap-dien-ra' && dateKey(today) <= dateKey(e.deadline) && e.registered < e.capacity
}

/** Hôm nay dạng DD/MM/YYYY (giờ máy chạy). */
export function todayString() {
  const d = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`
}

// ---------- Dữ liệu mẫu ----------

type Seed = Pick<EventItem, 'title' | 'summary' | 'date' | 'location' | 'mode'> & Partial<EventItem>

// 5 sự kiện vẽ chi tiết trong Figma Người dùng DNNVV (danh sách, chi tiết, sự kiện của tôi).
const FIGMA_DN: Seed[] = [
  {
    slug: 'hoi-thao-chuyen-doi-so-cho-dnnvv-2026',
    title: 'Hội thảo Chuyển đổi số cho doanh nghiệp nhỏ và vừa năm 2026',
    summary:
      'Chia sẻ giải pháp số hoá quy trình bán hàng, kế toán và quản trị nhân sự; giới thiệu gói hỗ trợ tư vấn chuyển đổi số miễn phí cho DNNVV theo Luật Hỗ trợ DNNVV.',
    date: '18/12/2026',
    time: '08:30 – 11:30',
    location: 'Hội trường tầng 3, Trung tâm Hỗ trợ DNNVV, Hà Nội',
    mode: 'truc-tiep',
    status: 'sap-dien-ra',
    topic: 'Chuyển đổi số',
    featured: true,
    views: 312,
    likes: 24,
    shares: 9,
    capacity: 150,
    registered: 75,
    deadline: '16/12/2026',
  },
  {
    slug: 'tap-huan-lap-ke-hoach-tai-chinh-cho-dnnvv',
    title: 'Tập huấn trực tuyến: Lập kế hoạch tài chính cho DNNVV',
    summary: 'Hướng dẫn lập dòng tiền 12 tháng, tiếp cận vốn vay ưu đãi và quỹ bảo lãnh tín dụng cho doanh nghiệp nhỏ và vừa.',
    date: '22/12/2026',
    time: '14:00 – 16:30',
    location: 'Họp trực tuyến – đường dẫn gửi qua email sau khi đăng ký',
    mode: 'truc-tuyen',
    status: 'sap-dien-ra',
    topic: 'Tài chính – tín dụng',
    views: 205,
    likes: 11,
    shares: 4,
    capacity: 300,
    registered: 210,
    deadline: '21/12/2026',
  },
  {
    slug: 'dien-dan-ket-noi-chuoi-cung-ung-det-may-da-giay',
    title: 'Diễn đàn Kết nối chuỗi cung ứng ngành dệt may – da giày',
    summary: 'Gặp gỡ doanh nghiệp đầu chuỗi, trao đổi yêu cầu tiêu chuẩn xanh và cơ hội trở thành nhà cung ứng cấp 1, cấp 2.',
    date: '14/12/2026',
    endDate: '15/12/2026',
    time: '08:00 – 17:00',
    location: 'TP. Hồ Chí Minh và trực tuyến',
    mode: 'ket-hop',
    status: 'dang-dien-ra',
    topic: 'Kết nối thị trường',
    views: 540,
    likes: 37,
    shares: 15,
    capacity: 400,
    registered: 400,
    deadline: '12/12/2026',
  },
  {
    slug: 'hoi-nghi-doi-thoai-thao-go-kho-khan-ve-thue-hai-quan',
    title: 'Hội nghị đối thoại tháo gỡ khó khăn về thuế, hải quan cho DNNVV',
    summary:
      'Giải đáp 36 câu hỏi của doanh nghiệp về hoàn thuế, hoá đơn điện tử và thủ tục hải quan. Đã có kết quả tổng hợp sự kiện.',
    date: '25/11/2026',
    time: '08:30 – 11:30',
    location: 'Hội trường tầng 3, Trung tâm Hỗ trợ DNNVV, Hà Nội',
    mode: 'truc-tiep',
    status: 'da-ket-thuc',
    topic: 'Chính sách – pháp luật',
    views: 866,
    likes: 52,
    shares: 21,
    capacity: 200,
    registered: 168,
    deadline: '23/11/2026',
    reportSlug: 'ket-qua-hoi-nghi-doi-thoai-thue-hai-quan-cho-dnnvv',
  },
  {
    slug: 'trien-lam-san-pham-dnnvv-vung-dong-bang-song-hong',
    title: 'Triển lãm sản phẩm DNNVV vùng Đồng bằng sông Hồng',
    summary: 'Không gian trưng bày, giới thiệu sản phẩm OCOP và hàng tiêu dùng của DNNVV các tỉnh Đồng bằng sông Hồng.',
    date: '05/01/2027',
    time: '08:00 – 17:00',
    location: 'Trung tâm Triển lãm Giảng Võ, Hà Nội',
    mode: 'truc-tiep',
    status: 'tam-hoan',
    topic: 'Kết nối thị trường',
    capacity: 500,
    registered: 120,
    deadline: '30/12/2026',
  },
]

// Theo Figma trang chung 580:3100 (8 sự kiện mỗi trạng thái); ngày chỉnh cho khớp trạng thái so với 14/12/2026.
const ONGOING: Seed[] = [
  { title: 'Diễn đàn phát triển hệ sinh thái khởi nghiệp', summary: 'Kết nối doanh nghiệp khởi nghiệp với chuyên gia, nhà đầu tư và đơn vị hỗ trợ.', date: '14/12/2026', location: 'Hà Nội', mode: 'truc-tiep', topic: 'Khởi nghiệp' },
  { title: 'Diễn đàn xúc tiến thương mại và thị trường xuất khẩu', summary: 'Cập nhật thông tin thị trường và các cơ hội hợp tác xuất khẩu cho doanh nghiệp.', date: '14/12/2026', location: 'TP. Hồ Chí Minh', mode: 'truc-tuyen', topic: 'Kết nối thị trường' },
  { title: 'Hội thảo chuyển đổi số trong kế toán và tài chính', summary: 'Giải pháp phần mềm kế toán và quản lý tài chính dành cho doanh nghiệp nhỏ và vừa.', date: '14/12/2026', location: 'Đà Nẵng', mode: 'truc-tuyen', topic: 'Chuyển đổi số' },
  { title: 'Chương trình kết nối giao thương trong nước 2027', summary: 'Kết nối doanh nghiệp với hệ thống phân phối, đối tác trong nước và mở rộng thị trường.', date: '14/12/2026', location: 'Hà Nội', mode: 'truc-tiep', topic: 'Kết nối thị trường' },
  { title: 'Ngày hội tư vấn pháp lý cho doanh nghiệp', summary: 'Luật sư giải đáp vướng mắc về hợp đồng, lao động và sở hữu trí tuệ.', date: '14/12/2026', location: 'Hà Nội', mode: 'truc-tiep', topic: 'Chính sách – pháp luật' },
  { title: 'Hội thảo tiếp cận vốn tín dụng ưu đãi', summary: 'Ngân hàng giới thiệu gói vay ưu đãi và hồ sơ cần chuẩn bị cho DNNVV.', date: '14/12/2026', location: 'TP. Hồ Chí Minh', mode: 'truc-tuyen', topic: 'Tài chính – tín dụng' },
  { title: 'Triển lãm công nghệ sản xuất thông minh', summary: 'Trưng bày giải pháp tự động hoá, IoT cho nhà máy quy mô vừa và nhỏ.', date: '14/12/2026', location: 'Đà Nẵng', mode: 'truc-tiep', topic: 'Chuyển đổi số' },
]

const UPCOMING: Seed[] = [
  { title: 'Hội thảo ứng dụng AI trong quản trị doanh nghiệp', summary: 'Giới thiệu ứng dụng AI trong vận hành, marketing và chăm sóc khách hàng.', date: '20/02/2027', location: 'Hà Nội', mode: 'truc-tiep', topic: 'Chuyển đổi số' },
  { title: 'Hội nghị phổ biến chính sách thuế, tài chính mới', summary: 'Cập nhật các quy định và chính sách thuế mới, giải đáp vướng mắc cho doanh nghiệp.', date: '15/02/2027', location: 'Hà Nội', mode: 'truc-tuyen', topic: 'Chính sách – pháp luật' },
  { title: 'Tập huấn lập kế hoạch kinh doanh cho doanh nghiệp vừa và nhỏ', summary: 'Nâng cao kỹ năng quản trị và hoạch định kinh doanh phù hợp với doanh nghiệp nhỏ và vừa.', date: '10/02/2027', location: 'Hà Nội', mode: 'truc-tuyen', topic: 'Đào tạo – quản trị' },
  { title: 'Triển lãm sản phẩm – giải pháp cho DNNVV 2027', summary: 'Giới thiệu sản phẩm, dịch vụ và các giải pháp công nghệ hỗ trợ hoạt động sản xuất và kinh doanh.', date: '05/02/2027', location: 'Hà Nội', mode: 'truc-tiep', topic: 'Kết nối thị trường' },
  { title: 'Diễn đàn doanh nghiệp nữ khởi nghiệp', summary: 'Chia sẻ kinh nghiệm và kết nối mạng lưới nữ doanh nhân trên cả nước.', date: '01/03/2027', location: 'TP. Hồ Chí Minh', mode: 'ket-hop', topic: 'Khởi nghiệp' },
  { title: 'Hội thảo thương mại điện tử xuyên biên giới', summary: 'Hướng dẫn đưa sản phẩm lên sàn quốc tế và quản lý logistics.', date: '25/02/2027', location: 'TP. Hồ Chí Minh', mode: 'truc-tuyen', topic: 'Kết nối thị trường' },
]

const ENDED: Seed[] = [
  { title: 'Hội thảo ứng dụng AI trong bán hàng trực tuyến', summary: 'Giới thiệu ứng dụng AI trong vận hành, marketing và chăm sóc khách hàng.', date: '12/12/2026', location: 'Hà Nội', mode: 'truc-tiep', topic: 'Chuyển đổi số' },
  { title: 'Hội nghị phổ biến chính sách hỗ trợ DNNVV năm 2026', summary: 'Cập nhật các quy định và chính sách mới, giải đáp vướng mắc cho doanh nghiệp.', date: '10/12/2026', location: 'Hà Nội', mode: 'truc-tuyen', topic: 'Chính sách – pháp luật' },
  { title: 'Tập huấn quản trị tài chính cho doanh nghiệp vừa và nhỏ', summary: 'Nâng cao kỹ năng quản trị dòng tiền và lập báo cáo tài chính.', date: '08/12/2026', location: 'Hà Nội', mode: 'truc-tuyen', topic: 'Tài chính – tín dụng' },
  { title: 'Triển lãm sản phẩm – giải pháp cho DNNVV 2026', summary: 'Giới thiệu sản phẩm, dịch vụ và các giải pháp công nghệ hỗ trợ hoạt động sản xuất và kinh doanh.', date: '05/12/2026', location: 'Hà Nội', mode: 'truc-tiep', topic: 'Kết nối thị trường' },
  { title: 'Diễn đàn hỗ trợ chuyển đổi số cho DNNVV', summary: 'Chia sẻ lộ trình chuyển đổi số và các nền tảng số miễn phí.', date: '28/11/2026', location: 'TP. Hồ Chí Minh', mode: 'truc-tiep', topic: 'Chuyển đổi số' },
  { title: 'Chương trình nâng cao năng lực tham gia chuỗi giá trị', summary: 'Đào tạo tiêu chuẩn chất lượng để trở thành nhà cung cấp cho doanh nghiệp FDI.', date: '12/11/2026', location: 'Hà Nội', mode: 'truc-tuyen', topic: 'Đào tạo – quản trị' },
  { title: 'Hội nghị kết nối doanh nghiệp và đối tác phát triển', summary: 'Tạo cơ hội hợp tác, mở rộng thị trường và thu hút nguồn lực cho DNNVV.', date: '09/11/2026', location: 'Đà Nẵng', mode: 'truc-tiep', topic: 'Kết nối thị trường' },
]

/** Điền các trường Figma không ghi (số liệu, sức chứa, hạn đăng ký) bằng số cố định theo thứ tự để HTML ổn định. */
function build(seeds: Seed[], status: EventStatus, offset: number): EventItem[] {
  return seeds.map((s, i) => {
    const n = offset + i
    const capacity = s.capacity ?? [150, 200, 300][n % 3]
    return {
      slug: slugify(s.title),
      time: '08:00 – 17:00',
      status,
      topic: EVENT_TOPICS[n % EVENT_TOPICS.length],
      organizer: EVENT_ORGANIZERS[n % 4 === 3 ? 1 + (n % 2) : 0],
      views: 120 + ((n * 37) % 400),
      likes: 5 + ((n * 7) % 40),
      shares: 2 + ((n * 3) % 15),
      capacity,
      registered: status === 'da-ket-thuc' ? capacity - (n % 20) : Math.round(capacity * (0.3 + (n % 5) * 0.1)),
      deadline: addDays(s.date, -2),
      ...s,
    }
  })
}

const EVENTS: EventItem[] = [
  ...build(FIGMA_DN, 'sap-dien-ra', 0),
  ...build(ONGOING, 'dang-dien-ra', 5),
  ...build(UPCOMING, 'sap-dien-ra', 12),
  ...build(ENDED, 'da-ket-thuc', 18),
]

// ponytail: dữ liệu mẫu lưu cứng; thay bằng API khi backend có endpoint sự kiện.
export async function getEvents(): Promise<EventItem[]> {
  return EVENTS
}

/** Chi tiết một sự kiện; undefined nếu slug không có. Nội dung Figma chỉ vẽ cho hội thảo CĐS, sự kiện khác dùng nội dung mẫu chung. */
export async function getEventDetail(slug: string): Promise<EventDetail | undefined> {
  const e = EVENTS.find((x) => x.slug === slug)
  if (!e) return undefined
  const isCds = e.slug === 'hoi-thao-chuyen-doi-so-cho-dnnvv-2026'
  const [start, end] = e.time.split('–').map((s) => s.trim())
  return {
    ...e,
    deadlineTime: '17:00',
    audienceLabel: 'DNNVV, hộ kinh doanh, hợp tác xã',
    intro: isCds
      ? 'Hội thảo giúp doanh nghiệp nhỏ và vừa nắm bắt xu hướng chuyển đổi số, lựa chọn giải pháp phù hợp với quy mô và tiếp cận các gói hỗ trợ tư vấn miễn phí theo Luật Hỗ trợ DNNVV. Doanh nghiệp tham dự được đăng ký tư vấn 1–1 với chuyên gia ngay tại hội thảo.'
      : `${e.summary} Sự kiện do ${e.organizer} tổ chức, dành cho doanh nghiệp nhỏ và vừa trên cả nước.`,
    audience: [
      'Chủ doanh nghiệp, cán bộ quản lý của DNNVV, hộ kinh doanh có nhu cầu chuyển đổi số',
      'Ưu tiên doanh nghiệp do phụ nữ làm chủ, doanh nghiệp khởi nghiệp sáng tạo',
      'Mỗi doanh nghiệp đăng ký tối đa 3 người tham dự',
    ],
    agenda: isCds
      ? [
          { time: '08:00 – 08:30', content: 'Đón tiếp đại biểu, check-in bằng mã QR', speaker: 'Ban tổ chức' },
          { time: '08:30 – 08:45', content: 'Phát biểu khai mạc', speaker: 'Lãnh đạo Cục PTDN tư nhân và KTTT' },
          { time: '08:45 – 09:45', content: 'Xu hướng chuyển đổi số và các gói hỗ trợ cho DNNVV', speaker: 'Chuyên gia tư vấn chuyển đổi số' },
          { time: '10:00 – 11:00', content: 'Chia sẻ thực tiễn: số hoá bán hàng và kế toán', speaker: 'Đại diện doanh nghiệp tiêu biểu' },
          { time: '11:00 – 11:30', content: 'Hỏi đáp, kết nối tư vấn 1–1', speaker: 'Ban tổ chức và chuyên gia' },
        ]
      : [
          { time: `${start} – …`, content: 'Đón tiếp đại biểu, check-in bằng mã QR', speaker: 'Ban tổ chức' },
          { time: '…', content: 'Phát biểu khai mạc và nội dung chính', speaker: 'Ban tổ chức, chuyên gia' },
          { time: `… – ${end}`, content: 'Hỏi đáp, kết nối doanh nghiệp', speaker: 'Ban tổ chức và chuyên gia' },
        ],
    // ponytail: href '#' vì chưa có file thật; khi có API thì trả link tải.
    documents: [
      { name: isCds ? 'Thu_moi_Hoi_thao_CDS_2026.pdf' : 'Thu_moi.pdf', size: '420 KB', href: '#' },
      { name: 'Chuong_trinh_chi_tiet.pdf', size: '180 KB', href: '#' },
    ],
    contact: { email: 'sukien@congdn.gov.vn', person: 'Phòng Hỗ trợ DNNVV · 024 xxxx xxxx' },
  }
}

/**
 * Sự kiện liên quan ở cột phải trang chi tiết: sự kiện chưa kết thúc mới đăng gần nhất, bỏ sự kiện đang xem
 * (Figma 767:3627: tập huấn 22/12, dệt may, triển lãm tạm hoãn).
 */
export async function getRelatedEvents(slug: string, limit = 3): Promise<EventItem[]> {
  return EVENTS.filter((e) => e.slug !== slug && e.status !== 'da-ket-thuc').slice(0, limit)
}
