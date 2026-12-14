/**
 * Dữ liệu thủ tục hành chính: danh sách và nội dung chi tiết. Dùng ở app/(marketing)/thu-tuc-hanh-chinh và sitemap.
 * Khi có API: thay phần thân getProcedures() bằng api.getList(...), giữ nguyên kiểu trả về.
 */

import type { AttachmentGroup, Procedure, ProcedureDetail, SubmissionResult } from '@/core/types/procedure'
import { slugify } from '@/core/utils/helpers/slugify'

/** Cổng Dịch vụ công Quốc gia (site ngoài): nơi nộp hồ sơ trực tuyến. */
export const PUBLIC_SERVICE_URL = 'https://dichvucong.gov.vn'

// ponytail: 3 thủ tục theo Figma, lưu cứng; thay bằng API khi backend có endpoint.
const TITLES = [
  'Đăng ký vào mạng lưới tư vấn viên',
  'Hỗ trợ tư vấn, công nghệ, phát triển nguồn nhân lực, khởi nghiệp sáng tạo và tham gia cụm liên kết ngành, chuỗi giá trị',
  'Hỗ trợ tư vấn, hướng dẫn hồ sơ, thủ tục chuyển đổi hộ kinh doanh thành doanh nghiệp',
]

export async function getProcedures(): Promise<Procedure[]> {
  return TITLES.map((title) => ({ slug: slugify(title), title }))
}

const FULL_TITLE =
  'Hỗ trợ tư vấn, công nghệ cho doanh nghiệp nhỏ và vừa, hỗ trợ phát triển nguồn nhân lực, hỗ trợ doanh nghiệp nhỏ và vừa khởi nghiệp sáng tạo và tham gia cụm liên kết ngành, chuỗi giá trị'
const AGENCY = 'Cơ quan, tổ chức hỗ trợ doanh nghiệp nhỏ và vừa'
const NO_TEMPLATE = 'Không có mẫu'
const ATTACH_IF_APPLICABLE = 'Đính kèm file (nếu áp dụng)'
const NO_SOURCE_TEMPLATE = 'Chưa có mẫu trong nguồn'
const ATTACH_CONFIRM = 'Đính kèm / cần xác nhận'

// Thành phần hồ sơ phải đính kèm ở bước 2 (Figma "Đính kèm tài liệu").
const ATTACHMENTS: AttachmentGroup[] = [
  {
    title: 'A. Tờ khai và hồ sơ chung',
    items: [
      {
        id: 'a1',
        name: 'Tờ khai xác định doanh nghiệp siêu nhỏ, doanh nghiệp nhỏ, doanh nghiệp vừa và đề xuất nhu cầu hỗ trợ theo Phụ lục ban hành kèm theo Nghị định số 80/2021/NĐ-CP',
        declaration: true,
      },
      { id: 'a2', name: 'Báo giá của bên cung cấp (nếu có)' },
    ],
  },
  {
    title: 'B. Minh chứng doanh nghiệp nhỏ và vừa khởi nghiệp sáng tạo',
    note: 'Chỉ chọn chứng từ phù hợp với căn cứ xác định của doanh nghiệp; không yêu cầu đồng thời tất cả các nhóm minh chứng.',
    items: [
      {
        id: 'b1',
        name: 'Giấy chứng nhận đạt giải thưởng cấp quốc gia, quốc tế về khởi nghiệp sáng tạo hoặc sản phẩm, dự án đổi mới sáng tạo',
        hint: 'Trong thời hạn theo tài liệu thủ tục (không quá 5 năm).',
      },
      {
        id: 'b2',
        name: 'Văn bằng bảo hộ sáng chế; hoặc Giấy chứng nhận doanh nghiệp khoa học và công nghệ, doanh nghiệp công nghệ cao, doanh nghiệp ứng dụng công nghệ cao',
        hint: 'Tải loại tài liệu áp dụng, còn thời hạn hiệu lực.',
      },
      {
        id: 'b3',
        name: 'Hợp đồng góp vốn hoặc văn bản xác nhận đầu tư của quỹ đầu tư khởi nghiệp sáng tạo',
        hint: 'Theo điều kiện trong hồ sơ nguồn: khoản đầu tư tối thiểu 1 tỷ đồng, không quá 5 năm.',
      },
      {
        id: 'b4',
        name: 'Văn bản cam kết đầu tư của quỹ đầu tư khởi nghiệp sáng tạo',
        hint: 'Theo điều kiện hồ sơ nguồn: tối thiểu 500 triệu đồng, không quá 1 năm.',
      },
      {
        id: 'b5',
        name: 'Văn bản xác nhận/hợp đồng hỗ trợ từ tổ chức hỗ trợ khởi nghiệp, khu làm việc chung, cơ sở ươm tạo hoặc trung tâm đổi mới sáng tạo',
        hint: 'Theo điều kiện hồ sơ nguồn: xác nhận/cam kết không quá 6 tháng.',
      },
    ],
  },
  {
    title: 'C. Minh chứng tham gia cụm liên kết ngành, chuỗi giá trị',
    note: 'Chọn chứng từ phù hợp với trường hợp: doanh nghiệp đầu chuỗi, doanh nghiệp có hợp đồng hoặc doanh nghiệp có tiềm năng là nhà cung ứng.',
    items: [
      {
        id: 'c1',
        name: 'Tài liệu xác định quy mô doanh nghiệp nhỏ và vừa đối với doanh nghiệp đầu chuỗi',
        hint: 'Trường hợp doanh nghiệp đầu chuỗi. Mẫu tài liệu cần hỏi cán bộ.',
      },
      {
        id: 'c2',
        name: 'Hợp đồng mua, bán sản phẩm, dịch vụ hoặc hợp đồng hợp tác, liên kết giữa doanh nghiệp với doanh nghiệp đầu chuỗi',
        hint: 'Trường hợp doanh nghiệp đã có ít nhất một hợp đồng.',
      },
      {
        id: 'c3',
        name: 'Văn bản xác nhận của doanh nghiệp đầu chuỗi về tiềm năng trở thành nhà cung ứng',
        hint: 'Trường hợp doanh nghiệp có tiềm năng trở thành nhà cung ứng. Mẫu tài liệu cần hỏi cán bộ.',
      },
      {
        id: 'c4',
        name: 'Các tài liệu liên quan trực tiếp khác (nếu có)',
        hint: 'Theo phạm vi nội dung hỗ trợ được đề nghị.',
      },
    ],
  },
]

// ponytail: chỉ thủ tục thứ 2 có nội dung trong Figma, hai thủ tục kia chưa có trang chi tiết (404).
export const procedureDetails: ProcedureDetail[] = [
  {
    slug: slugify(TITLES[1]),
    title: TITLES[1],
    fullTitle: FULL_TITLE,
    applicationTitle:
      'Hỗ trợ tư vấn, công nghệ cho doanh nghiệp nhỏ và vừa, hỗ trợ phát triển nguồn nhân lực, khởi nghiệp sáng tạo và tham gia cụm liên kết ngành, chuỗi giá trị',
    updatedAt: '2026-12-14',
    attachments: ATTACHMENTS,
    summary: [
      { label: 'Tên thủ tục', value: FULL_TITLE },
      { label: 'Lĩnh vực', value: 'Hỗ trợ DNNVV' },
      { label: 'Mã thủ tục', value: 'xxxx' },
      { label: 'Số quyết định', value: 'xxxxx' },
      { label: 'Đối tượng thực hiện', value: 'Doanh nghiệp nhỏ và vừa' },
      { label: 'Thời hạn giải quyết', value: '14 ngày làm việc' },
      { label: 'Cách thức thực hiện', value: 'Trực tiếp / Trực tuyến' },
      { label: 'Cơ quan thực hiện', value: AGENCY },
    ],
    steps: [
      'DNNVV lập hồ sơ đề xuất nhu cầu hỗ trợ và chuẩn bị tài liệu minh chứng.',
      'Gửi trực tiếp hoặc trực tuyến đến cơ quan, tổ chức hỗ trợ DNNVV.',
      'Cơ quan tiếp nhận xem xét, quyết định và thông báo trong thời hạn 14 ngày làm việc.',
      'Nếu doanh nghiệp đủ điều kiện nhưng hồ sơ thiếu, cơ quan hướng dẫn hoàn chỉnh hồ sơ.',
      'Nếu doanh nghiệp không đủ điều kiện, cơ quan thông báo cho doanh nghiệp.',
      'Khi dịch vụ hỗ trợ hoàn thành, thực hiện nghiệm thu, thanh lý và thanh toán kinh phí theo quy định.',
    ],
    methods: [
      ['Trực tuyến', '14 ngày làm việc', 'Nộp hồ sơ qua Cổng thông tin theo quy trình B1–B5.'],
      ['Trực tiếp', '14 ngày làm việc', 'Nộp tại đầu mối tiếp nhận theo tài liệu nguồn.'],
    ],
    documents: [
      {
        title: 'Tờ khai và nội dung đề xuất',
        rows: [
          [
            'Tờ khai xác định doanh nghiệp siêu nhỏ, nhỏ, vừa và đề xuất nhu cầu hỗ trợ; ghi rõ nội dung, mức ngân sách đề nghị hỗ trợ; báo giá bên cung cấp (nếu có)',
            'Phụ lục Nghị định 80/2021/NĐ-CP',
            'Nhập theo mẫu; báo giá nếu có',
          ],
        ],
      },
      {
        title: 'Minh chứng DNNVV khởi nghiệp sáng tạo – theo căn cứ áp dụng',
        rows: [
          [
            'Giấy chứng nhận giải thưởng cấp quốc gia, quốc tế về khởi nghiệp sáng tạo hoặc sản phẩm/dự án đổi mới sáng tạo, trong thời hạn 05 năm',
            NO_TEMPLATE,
            ATTACH_IF_APPLICABLE,
          ],
          [
            'Văn bằng bảo hộ sáng chế hoặc giấy chứng nhận doanh nghiệp khoa học và công nghệ/công nghệ cao/ứng dụng công nghệ cao còn hiệu lực',
            NO_TEMPLATE,
            ATTACH_IF_APPLICABLE,
          ],
          [
            'Hợp đồng góp vốn hoặc xác nhận khoản đầu tư từ quỹ khởi nghiệp sáng tạo tối thiểu 01 tỷ đồng; thời điểm đầu tư không quá 05 năm',
            NO_TEMPLATE,
            ATTACH_IF_APPLICABLE,
          ],
          [
            'Văn bản cam kết đầu tư tối thiểu 500 triệu đồng, thời điểm cam kết không quá 01 năm',
            NO_TEMPLATE,
            ATTACH_IF_APPLICABLE,
          ],
          [
            'Văn bản xác nhận hoặc hợp đồng hỗ trợ từ không gian làm việc chung, cơ sở ươm tạo, tổ chức hỗ trợ khởi nghiệp sáng tạo...',
            NO_TEMPLATE,
            ATTACH_IF_APPLICABLE,
          ],
        ],
      },
      {
        title: 'Minh chứng tham gia cụm liên kết ngành, chuỗi giá trị – theo trường hợp',
        rows: [
          ['Đối với doanh nghiệp đầu chuỗi: tài liệu xác định quy mô là DNNVV', NO_SOURCE_TEMPLATE, ATTACH_CONFIRM],
          [
            'Đối với DNNVV có hợp đồng liên kết: tối thiểu 01 hợp đồng mua/bán sản phẩm, dịch vụ hoặc hợp tác, liên kết với doanh nghiệp đầu chuỗi',
            NO_SOURCE_TEMPLATE,
            ATTACH_CONFIRM,
          ],
          [
            'Đối với DNNVV có tiềm năng cung ứng: xác nhận của doanh nghiệp đầu chuỗi hoặc cơ quan, tổ chức hỗ trợ DNNVV',
            NO_SOURCE_TEMPLATE,
            ATTACH_CONFIRM,
          ],
          ['Các tài liệu liên quan trực tiếp khác (nếu có)', NO_TEMPLATE, 'Đính kèm file (nếu có)'],
        ],
      },
    ],
    legalBases: [
      ['Luật Hỗ trợ doanh nghiệp nhỏ và vừa số 04/2017/QH14 ngày 12/6/2017', '1'],
      [
        'Nghị định số 80/2021/NĐ-CP ngày 26/8/2021 quy định chi tiết và hướng dẫn thi hành một số điều của Luật Hỗ trợ doanh nghiệp nhỏ và vừa',
        '2',
      ],
      [
        'Thông tư số 06/2022/TT-BKHĐT ngày 10/5/2022 của Bộ Kế hoạch và Đầu tư hướng dẫn một số điều của Nghị định số 80/2021/NĐ-CP',
        '3',
      ],
    ],
    agency: AGENCY,
    result: 'Thông báo phê duyệt hỗ trợ hoặc thông báo không đủ điều kiện hỗ trợ.',
  },
]

// ponytail: dữ liệu mẫu theo Figma (giữ chữ "minh họa"); thay bằng phản hồi của API gửi hồ sơ.
export function getSubmissionResult(failed: boolean): SubmissionResult {
  const common = {
    failed,
    submitter: 'Nguyễn Văn An',
    sentAt: '19/11/2026 15:42 (minh họa)',
    response: 'Thông tin ví dụ, chưa kết nối dịch vụ',
  }
  return failed
    ? {
        ...common,
        heading: 'Gửi hồ sơ không thành công',
        message: 'Hồ sơ vẫn được lưu ở trạng thái Nháp. Vui lòng thử gửi lại.',
        outcome: 'Gửi thất bại',
        code: 'Chưa được cấp',
        status: 'Nháp – chưa gửi',
        note: 'Lỗi gửi thử nghiệm (minh họa)',
      }
    : {
        ...common,
        heading: 'Gửi hồ sơ thành công',
        message: 'Hồ sơ của bạn đang chờ hệ thống kiểm tra tiếp nhận.',
        outcome: 'Gửi thành công',
        code: 'HT-2026-000135 (minh họa)',
        status: 'Chờ tiếp nhận',
        note: 'Hồ sơ đã được ghi nhận',
      }
}

export function getProcedureDetail(slug: string): ProcedureDetail | undefined {
  return procedureDetails.find((p) => p.slug === slug)
}
