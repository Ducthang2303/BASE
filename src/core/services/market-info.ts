/**
 * Dữ liệu MẪU trang "Thông tin thị trường, ngành hàng" (theo Figma). Phần ngoài những gì Figma vẽ (thẻ ở trang
 * 2, 3 của carousel) là giả định để chấm vị trí có nội dung. Khi có API: thay thân getMarketInfo().
 */

import type {
  MarketInfo,
  PublicationDetail,
  PublicationRef,
  ReportConfig,
  ReportItem,
  ReportKind,
  ReportList,
  SupplierDetail,
} from '@/core/types/market-info'
import { slugify } from '@/core/utils/helpers/slugify'

const APED = 'Cục Phát triển doanh nghiệp tư nhân và Kinh tế tập thể'
const BINH_MINH = 'Viện Nghiên cứu Kinh tế Bình Minh'
const TOAN_NANG = 'Viện Năng suất Toàn Năng'
const SAO_VIET = 'Trung tâm Hội nhập và Thương mại Sao Việt'
const HONG_HA = 'Công ty CP Chứng khoán Hồng Hà'

type Featured = [title: string, org: string, date: string]
const FEATURED: Featured[] = [
  ['Sổ tay hướng dẫn thực hành đầu tư dự án hạ tầng xã hội', APED, '28/11/2025'],
  ['Báo cáo thường niên chuyển đổi kép 2025 – Trí tuệ nhân tạo và tác động đến doanh nghiệp', BINH_MINH, '18/11/2025'],
  ['Báo cáo chuyển đổi kép thường niên năm 2025 (bản tiếng Anh)', TOAN_NANG, '18/11/2025'],
  ['Báo cáo xu hướng tiêu dùng xanh tại thị trường trong nước', BINH_MINH, '05/11/2025'],
  ['Cẩm nang tiếp cận thị trường xuất khẩu cho doanh nghiệp nhỏ', SAO_VIET, '22/10/2025'],
  ['Triển vọng ngành logistics giai đoạn 2026 – 2030', HONG_HA, '10/10/2025'],
  ['Khảo sát chuyển đổi số trong doanh nghiệp nhỏ và vừa', APED, '30/09/2025'],
  ['Báo cáo năng suất lao động ngành chế biến, chế tạo', TOAN_NANG, '12/09/2025'],
  ['Thị trường vốn và khả năng tiếp cận tín dụng của doanh nghiệp', HONG_HA, '28/08/2025'],
]

type Supplier = [name: string, initials: string, color: string]
const SUPPLIERS: Supplier[] = [
  ['Công ty CP Chứng khoán An Phát', 'AP', '#1362a7'],
  [BINH_MINH, 'BM', '#1c8a5a'],
  ['Công ty TNHH Tư vấn Đông Á', 'ĐA', '#c0392b'],
  [SAO_VIET, 'SV', '#e08a1e'],
  [HONG_HA, 'HH', '#4a57c2'],
  [TOAN_NANG, 'TN', '#1a9cb0'],
  ['Công ty CP Logistics Bến Xanh', 'BX', '#1c8a5a'],
  ['Công ty TNHH Giải pháp số Sao Mai', 'SM', '#e08a1e'],
  ['Hiệp hội Doanh nghiệp nhỏ và vừa', 'HH', '#0b3d7a'],
  ['Công ty CP Nghiên cứu Thị trường Việt', 'TV', '#6b4c93'],
  ['Công ty TNHH Kiểm toán Minh Bạch', 'MB', '#b23a48'],
  ['Trung tâm Xúc tiến Đầu tư miền Trung', 'MT', '#5d6b7a'],
  ['Công ty CP Dữ liệu Đại Phát', 'ĐP', '#d4a017'],
  ['Viện Chiến lược Công Thương', 'CT', '#1362a7'],
  ['Công ty TNHH Tư vấn Tân Tiến', 'TT', '#2e8b57'],
]

/** Trang chính và đường dẫn chi tiết nhà cung cấp (dùng cho breadcrumb, sitemap, liên kết). */
export const MARKET_INFO_PATH = '/ho-tro-doanh-nghiep/thong-tin-thi-truong'
export const INDUSTRY_REPORTS_PATH = `${MARKET_INFO_PATH}/bao-cao-nganh`
export const MARKET_REPORTS_PATH = `${MARKET_INFO_PATH}/bao-cao-thi-truong`
export const supplierPath = (slug: string) => `${MARKET_INFO_PATH}/nha-cung-cap/${slug}`
export const publicationPath = (supplierSlug: string, slug: string) => `${supplierPath(supplierSlug)}/an-pham/${slug}`

/** Địa chỉ mẫu, xoay vòng theo thứ tự nhà cung cấp (nhà cung cấp đầu lấy đúng địa chỉ trong Figma). */
const ADDRESSES = [
  'Số 25 phố Mẫu Sơn, phường Ba Đình, thành phố Hà Nội',
  'Số 112 đường Láng, phường Đống Đa, thành phố Hà Nội',
  'Số 48 đường Nguyễn Huệ, phường Bến Nghé, thành phố Hồ Chí Minh',
  'Số 9 đường Bạch Đằng, phường Hải Châu, thành phố Đà Nẵng',
  'Số 71 đường Lê Lợi, phường Hồng Bàng, thành phố Hải Phòng',
]

/** Phần sau tiền tố của tiêu đề ấn phẩm; 5 cái đầu và ngày ban hành đúng Figma, phần còn lại là giả định (ngày cũ hơn 5 cái đầu để trang 1 khi sắp xếp mới nhất trước đúng Figma). */
const PUBLICATIONS: [title: string, date: string][] = [
  ['Báo cáo triển vọng thị trường năm 2026: Tìm về giá trị thực', '28/08/2025'],
  ['Triển vọng kinh tế vĩ mô năm 2025: Tăng trưởng bền vững', '25/01/2025'],
  ['Báo cáo ngành ngân hàng quý IV/2024', '10/12/2024'],
  ['Báo cáo ngành bất động sản khu công nghiệp năm 2024', '05/09/2024'],
  ['Triển vọng thị trường năm 2024: Bước lùi chiến lược', '25/01/2024'],
  ['Báo cáo ngành bán lẻ quý IV/2023', '18/12/2023'],
  ['Phân tích thị trường trái phiếu doanh nghiệp năm 2023', '12/11/2023'],
  ['Báo cáo ngành thép: Áp lực giá và cơ hội xuất khẩu', '30/09/2023'],
  ['Cập nhật vĩ mô tháng 8/2023', '08/08/2023'],
  ['Báo cáo ngành dệt may quý II/2023', '20/07/2023'],
  ['Triển vọng ngành năng lượng tái tạo giai đoạn 2023 – 2025', '15/05/2023'],
  ['Báo cáo ngành logistics: Chi phí và chuyển đổi số', '22/03/2023'],
  ['Khảo sát niềm tin doanh nghiệp nhỏ và vừa đầu năm 2023', '05/02/2023'],
  ['Báo cáo ngành thực phẩm và đồ uống năm 2022', '14/12/2022'],
  ['Tổng quan thị trường lao động năm 2022', '30/06/2022'],
]
const TONES = ['blue', 'green', 'red', 'orange', 'indigo'] as const

/** Phần giới thiệu An Phát theo Figma; nhà cung cấp khác dùng đoạn chung ở `introOf`. */
const AN_PHAT_INTRO = [
  'Công ty CP Chứng khoán An Phát (tên viết tắt: APS) được cấp phép thành lập và hoạt động từ năm 2007, với các nghiệp vụ: môi giới chứng khoán, tự doanh, tư vấn đầu tư, lưu ký và bảo lãnh phát hành chứng khoán.',
  'Bộ phận Phân tích – Nghiên cứu của công ty định kỳ phát hành các báo cáo triển vọng kinh tế vĩ mô, báo cáo ngành và báo cáo thị trường phục vụ cộng đồng doanh nghiệp nhỏ và vừa.',
  'Giá trị cốt lõi: con người và công nghệ là nền tảng; lợi ích của khách hàng là trọng tâm.',
]

const introOf = (name: string) => [
  `${name} cung cấp thông tin, báo cáo và nghiên cứu thị trường, ngành hàng phục vụ cộng đồng doanh nghiệp nhỏ và vừa.`,
  'Các ấn phẩm được phát hành định kỳ, tổng hợp số liệu và nhận định để doanh nghiệp tham khảo khi lập kế hoạch kinh doanh.',
  'Mọi ấn phẩm có thể tải về miễn phí dưới dạng PDF.',
]

/** Dữ liệu mẫu chi tiết một nhà cung cấp; không có slug này thì trả null (trang báo 404). */
export async function getSupplier(slug: string): Promise<SupplierDetail | null> {
  const index = SUPPLIERS.findIndex(([name]) => slugify(name) === slug)
  if (index < 0) return null
  const [name, initials, color] = SUPPLIERS[index]
  // Tiền tố tiêu đề ấn phẩm: tên viết tắt (APS cho An Phát như Figma, còn lại là chữ cái đầu).
  const prefix = index === 0 ? 'APS' : initials
  const domain = `${slugify(initials)}-${index}.example.vn`
  return {
    slug,
    name,
    initials,
    color,
    kind: name.startsWith('Công ty') ? 'Doanh nghiệp' : 'Tổ chức',
    address: ADDRESSES[index % ADDRESSES.length],
    phone: index === 0 ? '1900 6868' : `1900 ${String(6000 + index * 137).slice(0, 4)}`,
    email: index === 0 ? 'research@anphat-sec.example.vn' : `lienhe@${domain}`,
    website: index === 0 ? 'www.anphat-sec.example.vn' : `www.${domain}`,
    intro: index === 0 ? AN_PHAT_INTRO : introOf(name),
    publications: PUBLICATIONS.map(([title, date], i) => ({
      id: `${slug}-${i}`,
      slug: slugify(`${prefix} ${title}`),
      title: `${prefix} – ${title}`,
      date,
      tone: TONES[i % TONES.length],
    })),
  }
}

/** Dung lượng PDF mẫu, xoay vòng (ấn phẩm đầu đúng Figma: 4,2 MB). */
const SIZES = ['4,2', '3,8', '5,1', '2,9', '4,6']

const FIRST_DESCRIPTION = [
  'Báo cáo đánh giá bối cảnh kinh tế vĩ mô trong nước và quốc tế, dự báo các động lực tăng trưởng chính của thị trường trong năm 2026 cùng những rủi ro cần lưu ý.',
  'Quyển 2 tập trung phân tích triển vọng của 12 nhóm ngành, đề xuất chiến lược phân bổ tài sản và danh mục theo dõi dành cho nhà đầu tư và doanh nghiệp.',
]

/** Nhãn in trên bìa: phần giữa "– " và ":" của tiêu đề, viết hoa (ấn phẩm đầu lấy đúng nhãn Figma). */
const coverLabelOf = (title: string) => (title.split('– ')[1] ?? title).split(':')[0].toUpperCase()

/**
 * Dữ liệu mẫu chi tiết một ấn phẩm; null nếu nhà cung cấp hoặc ấn phẩm không có (trang báo 404).
 * "Cùng nhà cung cấp": các ấn phẩm khác của nhà cung cấp. "Cùng lĩnh vực": ấn phẩm của nhà cung cấp kế tiếp trong
 * danh sách (chưa có phân loại lĩnh vực thật nên lấy tạm).
 */
export async function getPublication(supplierSlug: string, slug: string): Promise<PublicationDetail | null> {
  const supplier = await getSupplier(supplierSlug)
  const i = supplier?.publications.findIndex((p) => p.slug === slug) ?? -1
  if (!supplier || i < 0) return null
  const pub = supplier.publications[i]
  const toRef = (s: SupplierDetail) => (p: SupplierDetail['publications'][number]): PublicationRef => ({
    title: p.title,
    date: p.date,
    org: s.name,
    href: publicationPath(s.slug, p.slug),
  })
  const here = SUPPLIERS.findIndex(([name]) => slugify(name) === supplierSlug)
  const neighbor = await getSupplier(slugify(SUPPLIERS[(here + 1) % SUPPLIERS.length][0]))
  return {
    supplier: { slug: supplier.slug, name: supplier.name },
    // Chỉ ấn phẩm đầu của An Phát có hậu tố "Quyển 2" trong Figma.
    title: here === 0 && i === 0 ? `${pub.title} – Quyển 2` : pub.title,
    date: pub.date,
    category: 'Tổng hợp',
    views: Math.max(40, 532 - i * 29),
    downloads: Math.max(10, 214 - i * 11),
    size: `${SIZES[i % SIZES.length]} MB`,
    description:
      i === 0
        ? FIRST_DESCRIPTION
        : [
            `${pub.title} do ${supplier.name} phát hành, tổng hợp số liệu và nhận định phục vụ doanh nghiệp nhỏ và vừa.`,
            'Nội dung đầy đủ có trong tệp PDF đính kèm, có thể tải về hoặc xem trực tuyến.',
          ],
    coverLabel: i === 0 ? 'TRIỂN VỌNG THỊ TRƯỜNG 2026' : coverLabelOf(pub.title),
    tone: pub.tone,
    sameSupplier: supplier.publications.filter((_, k) => k !== i).slice(0, 4).map(toRef(supplier)),
    sameField: neighbor ? neighbor.publications.slice(0, 4).map(toRef(neighbor)) : [],
  }
}

/** 16 lĩnh vực nghiên cứu, thứ tự như cột "Tìm nhanh" trong Figma. */
const FIELDS = [
  'Công nghiệp chế biến và chế tạo',
  'Đầu tư',
  'Khoa học công nghệ',
  'Lao động',
  'Lưu trú và dịch vụ ăn uống',
  'Nghiên cứu ngành/lĩnh vực',
  'Nghiên cứu thị trường/lĩnh vực',
  'Nhân lực',
  'Nông nghiệp, Lâm nghiệp và Thuỷ sản',
  'Quy chuẩn, tiêu chuẩn',
  'Tài chính',
  'Thị trường',
  'Thông tin và Chuyển đổi số',
  'Thuế',
  'Tổng hợp',
  'Vận tải và kho bãi',
]

type Tone = ReportItem['tone']
type Row = [title: string, org: string, date: string, field: string, free: boolean, views: number, downloads: number, tone: Tone]
const [CN, DT, KH, LD, LT, NN, TC, TT, TH, VT, CT] = [
  FIELDS[0], FIELDS[1], FIELDS[2], FIELDS[3], FIELDS[4], FIELDS[8], FIELDS[10], FIELDS[11], FIELDS[12], FIELDS[15], FIELDS[13],
]
const AN_PHAT = 'Công ty CP Chứng khoán An Phát'
const DONG_A = 'Công ty TNHH Tư vấn Đông Á'

/**
 * Dữ liệu MẪU báo cáo ngành. 6 dòng đầu là 6 thẻ đầu trang trong Figma (số lượt xem/tải cũng đúng Figma). 8 dòng
 * "Lưu trú..." là kết quả lọc miễn phí trong Figma (8 kết quả). Thứ tự mảng là thứ tự "Mới nhất" (Figma không xếp
 * theo ngày). Dòng cuối là báo cáo trong ảnh chi tiết; các dòng còn lại là giả định cho đủ 20.
 */
const INDUSTRY_ROWS: Row[] = [
  ['Sổ tay hướng dẫn phương pháp triển khai dự án hạ tầng', APED, '15/07/2025', CN, true, 611, 328, 'blue'],
  ['Tổng quan thị trường chè: thách thức và cơ hội', BINH_MINH, '28/11/2024', NN, true, 74, 50, 'green'],
  ['Cẩm nang doanh nghiệp: hiệp định thương mại tự do', SAO_VIET, '10/05/2023', TT, true, 165, 55, 'red'],
  ['Báo cáo triển vọng ngành điện năm 2023', HONG_HA, '10/04/2023', CN, true, 843, 309, 'orange'],
  ['Chuyển dịch năng lượng Việt Nam: cơ hội và thách thức', TOAN_NANG, '08/11/2022', CN, true, 186, 119, 'indigo'],
  ['Cơ hội từ các hiệp định thương mại tự do thế hệ mới', APED, '27/10/2022', TT, true, 240, 96, 'teal'],
  ['Báo cáo thị trường du lịch và lưu trú Việt Nam', APED, '20/10/2022', LT, true, 520, 210, 'blue'],
  ['Xu hướng tiêu dùng dịch vụ ăn uống sau đại dịch', BINH_MINH, '12/09/2022', LT, true, 310, 140, 'green'],
  ['Cẩm nang chuyển đổi số cho doanh nghiệp nhà hàng, khách sạn', SAO_VIET, '25/08/2022', LT, true, 275, 120, 'red'],
  ['Đánh giá năng lực cạnh tranh ngành lưu trú', HONG_HA, '02/07/2022', LT, true, 198, 87, 'orange'],
  ['Thị trường homestay và du lịch cộng đồng', TOAN_NANG, '18/05/2022', LT, true, 160, 70, 'indigo'],
  ['Chuỗi cung ứng thực phẩm cho ngành dịch vụ ăn uống', APED, '07/04/2022', LT, true, 132, 58, 'teal'],
  ['Khảo sát chi phí vận hành khách sạn quy mô nhỏ', HONG_HA, '15/03/2022', LT, true, 118, 44, 'blue'],
  ['Báo cáo thị trường ẩm thực đường phố', BINH_MINH, '03/02/2022', LT, true, 96, 39, 'green'],
  ['Dòng vốn đầu tư vào doanh nghiệp nhỏ và vừa năm 2021', SAO_VIET, '20/12/2021', DT, false, 205, 64, 'red'],
  ['Tín dụng cho doanh nghiệp nhỏ và vừa: rào cản và giải pháp', HONG_HA, '15/10/2021', TC, false, 150, 52, 'orange'],
  ['Chính sách thuế mới và tác động tới doanh nghiệp nhỏ', BINH_MINH, '30/08/2021', CT, true, 340, 180, 'indigo'],
  ['Thị trường lao động ngành chế biến năm 2021', DONG_A, '12/06/2021', LD, true, 122, 61, 'teal'],
  ['Chi phí logistics và chuỗi vận tải nội địa', SAO_VIET, '05/04/2021', VT, true, 188, 73, 'blue'],
  ['Báo cáo lựa chọn ngành cho dự án xây dựng hệ sinh thái năng suất hướng tới việc làm bền vững tại Việt Nam', TOAN_NANG, '25/11/2022', LD, true, 286, 97, 'indigo'],
]

/**
 * Dữ liệu MẪU báo cáo thị trường. 6 dòng đầu là 6 thẻ đầu trong Figma (đúng số lượt xem/tải, ngày không xếp giảm
 * dần như Figma); các dòng còn lại là giả định cho đủ 20.
 */
const MARKET_ROWS: Row[] = [
  ['Sổ tay hướng dẫn phương pháp triển khai và lập báo cáo ESG – Dành cho doanh nghiệp trong ngành sản xuất', APED, '15/07/2025', CN, true, 611, 328, 'blue'],
  ['Báo cáo thường niên chuyển đổi kép 2025 – Trí tuệ nhân tạo và tác động đến doanh nghiệp', BINH_MINH, '18/11/2025', TH, true, 402, 175, 'green'],
  ['Triển vọng thị trường đầu tư năm 2026', AN_PHAT, '28/08/2025', DT, true, 532, 214, 'red'],
  ['Thị trường lao động Việt Nam quý III/2025', DONG_A, '20/10/2025', LD, true, 230, 88, 'orange'],
  ['Thị trường xuất khẩu nông sản sang khu vực Đông Nam Á', SAO_VIET, '05/09/2025', NN, true, 198, 76, 'indigo'],
  ['Báo cáo thị trường thương mại điện tử năm 2025', HONG_HA, '12/08/2025', TH, true, 175, 70, 'teal'],
  ['Báo cáo chuyển đổi kép thường niên năm 2025 (bản tiếng Anh)', APED, '28/11/2025', TH, true, 140, 61, 'blue'],
  ['Sổ tay chung về triển khai và lập báo cáo ESG', APED, '15/07/2025', CN, true, 260, 112, 'green'],
  ['Thị trường tín dụng doanh nghiệp nhỏ và vừa quý II/2025', AN_PHAT, '30/06/2025', TC, false, 190, 66, 'red'],
  ['Cập nhật chính sách thuế năm 2025 cho doanh nghiệp nhỏ', BINH_MINH, '20/05/2025', CT, true, 320, 140, 'orange'],
  ['Thị trường khoa học công nghệ và đổi mới sáng tạo 2025', TOAN_NANG, '10/04/2025', KH, true, 154, 58, 'indigo'],
  ['Triển vọng thị trường vận tải và kho bãi năm 2025', SAO_VIET, '02/03/2025', VT, true, 120, 47, 'teal'],
  ['Thị trường lưu trú và du lịch mùa cao điểm 2025', HONG_HA, '15/02/2025', LT, true, 210, 90, 'blue'],
  ['Báo cáo thị trường lao động quý IV/2024', DONG_A, '20/01/2025', LD, true, 168, 71, 'green'],
  ['Dòng vốn đầu tư vào khởi nghiệp năm 2024', AN_PHAT, '10/12/2024', DT, false, 205, 83, 'red'],
  ['Thị trường công nghệ số trong doanh nghiệp nhỏ 2024', APED, '25/10/2024', TH, true, 288, 126, 'orange'],
  ['Khảo sát thị trường nông sản chế biến 2024', BINH_MINH, '12/09/2024', NN, true, 110, 42, 'indigo'],
  ['Thị trường vốn và khả năng tiếp cận tín dụng 2024', HONG_HA, '30/07/2024', TC, true, 142, 55, 'teal'],
  ['Triển vọng ngành chế biến chế tạo giai đoạn 2024 – 2026', TOAN_NANG, '15/05/2024', CN, true, 177, 69, 'blue'],
  ['Tổng quan thị trường thuế và hải quan 2024', SAO_VIET, '01/03/2024', CT, true, 99, 34, 'green'],
]

/** Mô tả chi tiết đúng Figma cho 2 báo cáo có ảnh chi tiết; báo cáo khác dùng mô tả chung ở `toItems`. */
const REPORT_DETAILS: Record<string, { description: string[]; coverLabel: string; tone?: Tone }> = {
  [MARKET_ROWS[0][0]]: {
    description: [
      'Tài liệu hướng dẫn phương pháp triển khai ESG và lập báo cáo ESG dành cho doanh nghiệp trong ngành sản xuất, cung cấp thông tin và tài liệu tham chiếu hỗ trợ doanh nghiệp trong hành trình chuyển đổi ESG.',
      'Nội dung giúp doanh nghiệp ứng phó với các rủi ro liên quan đến phát triển bền vững và thực hiện công bố thông tin về ESG, phù hợp với quy định của Việt Nam và thông lệ quốc tế.',
      'Doanh nghiệp có thể tham khảo thêm “Sổ tay chung” về triển khai và lập báo cáo ESG được phát hành cùng thời điểm.',
    ],
    coverLabel: 'HƯỚNG DẪN PHƯƠNG PHÁP TRIỂN KHAI VÀ LẬP BÁO CÁO ESG',
    // Figma: bìa trang chi tiết màu xanh lá, khác thẻ xanh dương ở danh sách.
    tone: 'green',
  },
  [INDUSTRY_ROWS[19][0]]: {
    description: [
      'Các nền kinh tế đang phát triển thường phải đối mặt với những thách thức về tốc độ tăng năng suất và tạo việc làm bền vững. Chương trình xây dựng hệ sinh thái năng suất hướng tới việc làm bền vững được khởi xướng nhằm giải quyết những thách thức này.',
      'Báo cáo trình bày phương pháp, tiêu chí và kết quả lựa chọn các ngành ưu tiên tại Việt Nam để triển khai thí điểm chương trình.',
    ],
    coverLabel: 'BÁO CÁO LỰA CHỌN NGÀNH',
  },
}

/** Dựng danh sách báo cáo: thêm slug, dung lượng, nhãn bìa, mô tả (đúng Figma nếu có trong REPORT_DETAILS). */
const toItems = (rows: Row[], idPrefix: string): ReportItem[] =>
  rows.map(([title, org, date, field, free, views, downloads, tone], i) => ({
    id: `${idPrefix}-${i}`,
    slug: slugify(title),
    title,
    org,
    date,
    field,
    free,
    views,
    downloads,
    tone,
    // Figma: cả hai báo cáo có ảnh chi tiết đều 4,2 MB.
    size: REPORT_DETAILS[title] ? '4,2 MB' : `${SIZES[i % SIZES.length]} MB`,
    coverLabel: REPORT_DETAILS[title]?.coverLabel ?? coverLabelOf(title),
    description: REPORT_DETAILS[title]?.description ?? [
      `${title} do ${org} phát hành, tổng hợp số liệu và nhận định phục vụ doanh nghiệp nhỏ và vừa.`,
      'Nội dung đầy đủ có trong tệp PDF đính kèm, có thể tải về hoặc xem trực tuyến.',
    ],
  }))

const REPORTS: Record<ReportKind, ReportItem[]> = {
  nganh: toItems(INDUSTRY_ROWS, 'bc'),
  'thi-truong': toItems(MARKET_ROWS, 'tt'),
}

/** Cấu hình hai trang danh sách báo cáo; "Thị trường" / "Tất cả nhà cung cấp" chọn sẵn theo Figma Báo cáo thị trường. */
export const REPORT_CONFIG: Record<ReportKind, ReportConfig> = {
  nganh: {
    path: INDUSTRY_REPORTS_PATH,
    title: 'Báo cáo ngành',
    resultTitle: 'Kết quả báo cáo ngành',
    searchHint: 'Tìm báo cáo ngành...',
    quickSheetTitle: 'Bộ lọc',
    allField: null,
    allSupplier: null,
    popularFields: null,
  },
  'thi-truong': {
    path: MARKET_REPORTS_PATH,
    title: 'Báo cáo thị trường',
    resultTitle: 'Kết quả báo cáo thị trường',
    searchHint: 'Tìm báo cáo thị trường...',
    quickSheetTitle: 'Tìm kiếm báo cáo thị trường',
    allField: 'Thị trường',
    allSupplier: 'Tất cả nhà cung cấp',
    popularFields: ['Thị trường', 'Thuế', 'Đầu tư', 'Lao động', 'Công nghệ', 'Khoa học công nghệ'],
  },
}

export const reportPath = (kind: ReportKind, slug: string) => `${REPORT_CONFIG[kind].path}/${slug}`

/** Dữ liệu mẫu trang danh sách báo cáo; lọc, sắp xếp làm phía client. Khi có API: thay thân hàm này. */
export async function getReportList(kind: ReportKind): Promise<ReportList> {
  const { allSupplier } = REPORT_CONFIG[kind]
  return {
    fields: FIELDS,
    suppliers: [...(allSupplier ? [allSupplier] : []), APED, ...SUPPLIERS.map(([name]) => name)],
    reports: REPORTS[kind],
  }
}

/**
 * Chi tiết một báo cáo (dùng lại giao diện chi tiết ấn phẩm); null nếu không có (trang báo 404).
 * "Cùng nhà cung cấp" / "Cùng lĩnh vực": các báo cáo khác cùng đơn vị / cùng lĩnh vực trong danh sách.
 */
export async function getReport(kind: ReportKind, slug: string): Promise<PublicationDetail | null> {
  const r = REPORTS[kind].find((x) => x.slug === slug)
  if (!r) return null
  const ref = (x: ReportItem): PublicationRef => ({ title: x.title, date: x.date, org: x.org, href: reportPath(kind, x.slug) })
  const others = REPORTS[kind].filter((x) => x.id !== r.id)
  return {
    // Chỉ đơn vị có trang nhà cung cấp mới có slug (Cục APED không phải nhà cung cấp trong danh sách).
    supplier: { slug: SUPPLIERS.some(([name]) => name === r.org) ? slugify(r.org) : '', name: r.org },
    title: r.title,
    date: r.date,
    category: r.field,
    views: r.views,
    downloads: r.downloads,
    size: r.size,
    description: r.description,
    coverLabel: r.coverLabel,
    tone: REPORT_DETAILS[r.title]?.tone ?? r.tone,
    sameSupplier: others.filter((x) => x.org === r.org).slice(0, 3).map(ref),
    sameField: others.filter((x) => x.field === r.field).slice(0, 3).map(ref),
  }
}

export async function getMarketInfo(): Promise<MarketInfo> {
  return {
    featured: FEATURED.map(([title, org, date], i) => ({ id: `nb-${i}`, title, org, date })),
    suppliers: SUPPLIERS.map(([name, initials, color], i) => ({ id: `cc-${i}`, slug: slugify(name), name, initials, color })),
    industries: [
      { label: 'Công nghiệp chế biến và chế tạo', icon: 'factory' },
      { label: 'Lưu trú và dịch vụ ăn uống', icon: 'hotel' },
      { label: 'Nông nghiệp, Lâm nghiệp và Thuỷ sản', icon: 'leaf' },
      { label: 'Thông tin và Chuyển đổi số', icon: 'chip' },
      { label: 'Vận tải và kho bãi', icon: 'truck' },
    ],
    markets: [
      { label: 'Thuế', icon: 'tax' },
      { label: 'Công nghệ', icon: 'cpu' },
      { label: 'Đầu tư', icon: 'coins' },
      { label: 'Khoa học công nghệ', icon: 'flask' },
      { label: 'Khoa học và công nghệ', icon: 'atom' },
      { label: 'Lao động', icon: 'people' },
    ],
    latest: [
      { id: 'm-1', title: 'Sổ tay hướng dẫn phương pháp triển khai dự án hạ tầng', org: APED, date: '15/07/2025', views: 611, downloads: 328, tone: 'blue' },
      { id: 'm-2', title: 'Tổng quan thị trường chè: thách thức và cơ hội', org: BINH_MINH, date: '28/11/2024', views: 74, downloads: 50, tone: 'green' },
      { id: 'm-3', title: 'Cẩm nang doanh nghiệp: hiệp định thương mại tự do', org: SAO_VIET, date: '10/05/2023', views: 165, downloads: 55, tone: 'red' },
      { id: 'm-4', title: 'Báo cáo triển vọng ngành điện năm 2023', org: HONG_HA, date: '10/04/2023', views: 98, downloads: 27, tone: 'orange' },
    ],
  }
}
