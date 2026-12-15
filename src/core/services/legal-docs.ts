/**
 * Văn bản pháp luật (ảnh thiết kế "APED_VanBanPhapLuat" web, "Văn bản pháp luật - mobile", "Chi tiết văn bản pháp luật - Web").
 * Dữ liệu mẫu theo ảnh: 8 văn bản (số hiệu, ngày ban hành lấy theo ảnh mobile vì ảnh web lặp số "72/2024/NĐ-CP").
 * Văn bản 80/2025/NĐ-CP có nội dung + 3 tệp đính kèm đúng ảnh chi tiết; văn bản khác sinh nội dung mẫu ngắn.
 * ponytail: khi có API thì getLegalDocs/getLegalDoc gọi backend, giữ nguyên kiểu LegalDoc.
 */

/** Đường dẫn trang danh sách; chi tiết là `${LEGAL_DOCS_PATH}/[slug]`. */
export const LEGAL_DOCS_PATH = '/van-ban-phap-luat'

export type LegalDocType = 'luat' | 'nghi-dinh' | 'thong-tu' | 'quyet-dinh'

export const LEGAL_DOC_TYPE_LABELS: Record<LegalDocType, string> = {
  luat: 'Luật',
  'nghi-dinh': 'Nghị định',
  'thong-tu': 'Thông tư',
  'quyet-dinh': 'Quyết định',
}

export const LEGAL_DOC_FIELDS = [
  'Hỗ trợ doanh nghiệp',
  'Tài chính doanh nghiệp',
  'Chuyển đổi số',
  'Quản trị doanh nghiệp',
  'Đổi mới sáng tạo',
  'Kinh tế tập thể',
] as const

export type LegalDocArticle = { title: string; body: string }

export type LegalDocFile = { name: string; size: string; href: string }

export type LegalDoc = {
  slug: string
  type: LegalDocType
  /** Số, ký hiệu, vd "80/2025/NĐ-CP". */
  number: string
  /** Tên đầy đủ hiện ở thẻ và h1 trang chi tiết. */
  title: string
  /** Dòng "Về ..." dưới tên loại văn bản trong khối Nội dung chi tiết. */
  subject: string
  agency: string
  field: (typeof LEGAL_DOC_FIELDS)[number]
  /** dd/mm/yyyy như ảnh thiết kế. */
  issuedAt: string
  effectiveAt: string
  /** Trích yếu. */
  summary: string
  preamble: string[]
  articles: LegalDocArticle[]
  files: LegalDocFile[]
}

/** "15/09/2025" → "2025-09-15" để so sánh / sắp xếp. */
export const toIsoDate = (d: string) => d.split('/').reverse().join('-')

const pdf = (name: string, size: string): LegalDocFile => ({ name, size, href: '#' })

// Căn cứ dùng chung cho văn bản mẫu (giống ảnh chi tiết 80/2025/NĐ-CP).
const PREAMBLE = ['Căn cứ các quy định hiện hành về hỗ trợ doanh nghiệp nhỏ và vừa;', 'Theo đề nghị của cơ quan có thẩm quyền;']

/** Nội dung mẫu 3 điều cho văn bản chưa có nội dung riêng. */
function sampleArticles(scope: string, subjects: string): LegalDocArticle[] {
  return [
    { title: 'Điều 1. Phạm vi điều chỉnh', body: `Văn bản này ${scope}` },
    { title: 'Điều 2. Đối tượng áp dụng', body: `Văn bản này áp dụng đối với ${subjects}` },
    {
      title: 'Điều 3. Hiệu lực thi hành',
      body: 'Văn bản này có hiệu lực kể từ ngày ký ban hành. Các cơ quan, tổ chức, cá nhân có liên quan chịu trách nhiệm thi hành văn bản này.',
    },
  ]
}

const DOCS: LegalDoc[] = [
  {
    slug: 'nghi-dinh-80-2025-nd-cp',
    type: 'nghi-dinh',
    number: '80/2025/NĐ-CP',
    title: 'Nghị định số 80/2025/NĐ-CP về hỗ trợ phát triển doanh nghiệp nhỏ và vừa',
    subject: 'Về hỗ trợ phát triển doanh nghiệp nhỏ và vừa',
    agency: 'Chính phủ',
    field: 'Hỗ trợ doanh nghiệp',
    issuedAt: '15/09/2025',
    effectiveAt: '01/10/2025',
    summary: 'Quy định chi tiết một số điều của Luật Hỗ trợ doanh nghiệp nhỏ và vừa.',
    preamble: PREAMBLE,
    articles: [
      {
        title: 'Điều 1. Phạm vi điều chỉnh',
        body: 'Văn bản này quy định các nguyên tắc chung, nhóm nội dung và điều kiện thực hiện hoạt động hỗ trợ doanh nghiệp nhỏ và vừa; hướng dẫn trách nhiệm phối hợp giữa cơ quan quản lý, tổ chức hỗ trợ và doanh nghiệp trong quá trình tiếp nhận, triển khai chương trình.',
      },
      {
        title: 'Điều 2. Đối tượng áp dụng',
        body: 'Đối tượng áp dụng gồm doanh nghiệp nhỏ và vừa, cơ quan quản lý nhà nước, đơn vị hỗ trợ và tổ chức có liên quan đến việc cung cấp thông tin, tư vấn, đào tạo, chuyển đổi số và phát triển thị trường.',
      },
      {
        title: 'Điều 3. Nguyên tắc hỗ trợ',
        body: 'Việc hỗ trợ được thực hiện công khai, minh bạch, đúng đối tượng; ưu tiên doanh nghiệp do phụ nữ làm chủ, doanh nghiệp sử dụng nhiều lao động nữ và doanh nghiệp xã hội. Trường hợp doanh nghiệp đồng thời đáp ứng điều kiện của nhiều mức hỗ trợ khác nhau thì được lựa chọn mức hỗ trợ có lợi nhất.',
      },
      {
        title: 'Điều 4. Hồ sơ, trình tự đề nghị hỗ trợ',
        body: 'Doanh nghiệp nộp hồ sơ đề nghị hỗ trợ trực tuyến trên Cổng thông tin doanh nghiệp nhỏ và vừa hoặc trực tiếp tại cơ quan, tổ chức hỗ trợ. Trong thời hạn 10 ngày làm việc kể từ ngày nhận đủ hồ sơ hợp lệ, cơ quan, tổ chức hỗ trợ có trách nhiệm thông báo kết quả cho doanh nghiệp.',
      },
      {
        title: 'Điều 5. Hiệu lực thi hành',
        body: 'Nghị định này có hiệu lực thi hành kể từ ngày 01 tháng 10 năm 2025. Các Bộ trưởng, Thủ trưởng cơ quan ngang bộ, Chủ tịch Ủy ban nhân dân tỉnh, thành phố trực thuộc trung ương và các tổ chức, cá nhân có liên quan chịu trách nhiệm thi hành Nghị định này.',
      },
    ],
    files: [
      pdf('Nghi-dinh-80-2025-ND-CP.pdf', '1.2 MB'),
      pdf('Phu-luc-I-Danh-muc-ho-tro.pdf', '806 KB'),
      pdf('Phu-luc-II-Mau-bieu-thuc-hien.pdf', '620 KB'),
    ],
  },
  {
    slug: 'thong-tu-12-2025-tt-btc',
    type: 'thong-tu',
    number: '12/2025/TT-BTC',
    title: 'Thông tư số 12/2025/TT-BTC hướng dẫn quản lý, sử dụng và quyết toán kinh phí hỗ trợ doanh nghiệp',
    subject: 'Hướng dẫn quản lý, sử dụng và quyết toán kinh phí hỗ trợ doanh nghiệp',
    agency: 'Bộ Tài chính',
    field: 'Tài chính doanh nghiệp',
    issuedAt: '28/08/2025',
    effectiveAt: '15/10/2025',
    summary: 'Hướng dẫn việc lập, phân bổ, quản lý, sử dụng và quyết toán kinh phí.',
    preamble: PREAMBLE,
    articles: sampleArticles(
      'hướng dẫn việc lập dự toán, phân bổ, quản lý, sử dụng và quyết toán kinh phí ngân sách nhà nước hỗ trợ doanh nghiệp nhỏ và vừa.',
      'cơ quan, đơn vị được giao kinh phí hỗ trợ doanh nghiệp nhỏ và vừa và doanh nghiệp được hỗ trợ.',
    ),
    files: [pdf('Thong-tu-12-2025-TT-BTC.pdf', '940 KB')],
  },
  {
    slug: 'quyet-dinh-915-qd-btc',
    type: 'quyet-dinh',
    number: '915/QĐ-BTC',
    title: 'Quyết định số 915/QĐ-BTC ban hành Kế hoạch chuyển đổi số trong lĩnh vực phát triển doanh nghiệp',
    subject: 'Ban hành Kế hoạch chuyển đổi số trong lĩnh vực phát triển doanh nghiệp',
    agency: 'Bộ Tài chính',
    field: 'Chuyển đổi số',
    issuedAt: '10/08/2025',
    effectiveAt: '10/08/2025',
    summary: 'Ban hành kế hoạch triển khai chuyển đổi số, thúc đẩy ứng dụng công nghệ.',
    preamble: PREAMBLE,
    articles: sampleArticles(
      'ban hành Kế hoạch triển khai chuyển đổi số, thúc đẩy ứng dụng công nghệ trong lĩnh vực phát triển doanh nghiệp.',
      'các đơn vị thuộc Bộ Tài chính và tổ chức, doanh nghiệp tham gia Kế hoạch.',
    ),
    files: [pdf('Quyet-dinh-915-QD-BTC.pdf', '512 KB'), pdf('Ke-hoach-chuyen-doi-so.pdf', '1.1 MB')],
  },
  {
    slug: 'luat-ho-tro-dnnvv-41-2024-qh15',
    type: 'luat',
    number: '41/2024/QH15',
    title: 'Luật Hỗ trợ doanh nghiệp nhỏ và vừa (sửa đổi, bổ sung)',
    subject: 'Hỗ trợ doanh nghiệp nhỏ và vừa (sửa đổi, bổ sung)',
    agency: 'Quốc hội',
    field: 'Hỗ trợ doanh nghiệp',
    issuedAt: '20/06/2024',
    effectiveAt: '01/01/2025',
    summary: 'Luật quy định về chính sách, biện pháp hỗ trợ doanh nghiệp nhỏ và vừa.',
    preamble: ['Căn cứ Hiến pháp nước Cộng hòa xã hội chủ nghĩa Việt Nam;'],
    articles: sampleArticles(
      'quy định về nguyên tắc, nội dung, nguồn lực hỗ trợ doanh nghiệp nhỏ và vừa; trách nhiệm của cơ quan, tổ chức, cá nhân liên quan.',
      'doanh nghiệp nhỏ và vừa được thành lập, tổ chức và hoạt động theo quy định của pháp luật về doanh nghiệp và cơ quan, tổ chức, cá nhân có liên quan.',
    ),
    files: [pdf('Luat-41-2024-QH15.pdf', '1.6 MB')],
  },
  {
    slug: 'nghi-dinh-72-2024-nd-cp',
    type: 'nghi-dinh',
    number: '72/2024/NĐ-CP',
    title: 'Nghị định số 72/2024/NĐ-CP quy định về quản trị doanh nghiệp',
    subject: 'Quy định về quản trị doanh nghiệp',
    agency: 'Chính phủ',
    field: 'Quản trị doanh nghiệp',
    issuedAt: '30/05/2024',
    effectiveAt: '15/07/2024',
    summary: 'Quy định về nguyên tắc quản trị, cơ cấu tổ chức, hoạt động và trách nhiệm.',
    preamble: PREAMBLE,
    articles: sampleArticles(
      'quy định về nguyên tắc quản trị, cơ cấu tổ chức, hoạt động và trách nhiệm của người quản lý doanh nghiệp.',
      'doanh nghiệp, người quản lý doanh nghiệp và cơ quan, tổ chức, cá nhân có liên quan.',
    ),
    files: [pdf('Nghi-dinh-72-2024-ND-CP.pdf', '870 KB')],
  },
  {
    slug: 'thong-tu-05-2024-tt-bkhdt',
    type: 'thong-tu',
    number: '05/2024/TT-BKHĐT',
    title: 'Thông tư số 05/2024/TT-BKHĐT hướng dẫn đánh giá, xếp loại hiệu quả hoạt động của doanh nghiệp',
    subject: 'Hướng dẫn đánh giá, xếp loại hiệu quả hoạt động của doanh nghiệp',
    agency: 'Bộ Kế hoạch và Đầu tư',
    field: 'Quản trị doanh nghiệp',
    issuedAt: '18/04/2024',
    effectiveAt: '01/06/2024',
    summary: 'Hướng dẫn phương pháp đánh giá, tiêu chí xếp loại hiệu quả hoạt động.',
    preamble: PREAMBLE,
    articles: sampleArticles(
      'hướng dẫn phương pháp đánh giá, tiêu chí xếp loại hiệu quả hoạt động của doanh nghiệp.',
      'doanh nghiệp và cơ quan đại diện chủ sở hữu, cơ quan quản lý có liên quan.',
    ),
    files: [pdf('Thong-tu-05-2024-TT-BKHDT.pdf', '734 KB')],
  },
  {
    slug: 'quyet-dinh-286-qd-ttg',
    type: 'quyet-dinh',
    number: '286/QĐ-TTg',
    title: 'Quyết định số 286/QĐ-TTg phê duyệt Chương trình hỗ trợ doanh nghiệp đổi mới sáng tạo',
    subject: 'Phê duyệt Chương trình hỗ trợ doanh nghiệp đổi mới sáng tạo',
    agency: 'Thủ tướng Chính phủ',
    field: 'Đổi mới sáng tạo',
    issuedAt: '12/03/2024',
    effectiveAt: '12/03/2024',
    summary: 'Phê duyệt chương trình hỗ trợ doanh nghiệp đổi mới sáng tạo.',
    preamble: PREAMBLE,
    articles: sampleArticles(
      'phê duyệt Chương trình hỗ trợ doanh nghiệp đổi mới sáng tạo, gồm mục tiêu, nhiệm vụ, giải pháp và tổ chức thực hiện.',
      'doanh nghiệp khởi nghiệp sáng tạo, tổ chức hỗ trợ đổi mới sáng tạo và cơ quan, tổ chức có liên quan.',
    ),
    files: [pdf('Quyet-dinh-286-QD-TTg.pdf', '458 KB')],
  },
  {
    slug: 'nghi-dinh-45-2024-nd-cp',
    type: 'nghi-dinh',
    number: '45/2024/NĐ-CP',
    title: 'Nghị định số 45/2024/NĐ-CP về phát triển kinh tế tập thể, hợp tác xã',
    subject: 'Về phát triển kinh tế tập thể, hợp tác xã',
    agency: 'Chính phủ',
    field: 'Kinh tế tập thể',
    issuedAt: '05/03/2024',
    effectiveAt: '20/04/2024',
    summary: 'Quy định về chính sách phát triển kinh tế tập thể, hợp tác xã.',
    preamble: PREAMBLE,
    articles: sampleArticles(
      'quy định về chính sách hỗ trợ, ưu đãi phát triển kinh tế tập thể, hợp tác xã.',
      'tổ hợp tác, hợp tác xã, liên hiệp hợp tác xã và cơ quan, tổ chức, cá nhân có liên quan.',
    ),
    files: [pdf('Nghi-dinh-45-2024-ND-CP.pdf', '690 KB')],
  },
]

export const LEGAL_DOC_AGENCIES = [...new Set(DOCS.map((d) => d.agency))]

export async function getLegalDocs(): Promise<LegalDoc[]> {
  return DOCS
}

export async function getLegalDoc(slug: string): Promise<LegalDoc | undefined> {
  return DOCS.find((d) => d.slug === slug)
}
