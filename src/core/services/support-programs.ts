/**
 * Dữ liệu Chương trình hỗ trợ DNNVV (trang /ho-tro-doanh-nghiep/chuong-trinh-ho-tro).
 * ponytail: dữ liệu mẫu đúng theo ảnh thiết kế "Chương trình hỗ trợ DNNVV" (web) và "- Mobile".
 * Khi có API: thay thân getSupportPrograms() bằng lời gọi API, giữ nguyên kiểu trả về.
 */

export const SUPPORT_PROGRAMS_PATH = '/ho-tro-doanh-nghiep/chuong-trinh-ho-tro'

export type ProgramLevel = 'trung-uong' | 'dia-phuong'
export type ProgramKind = 'chung' | 'trong-tam'

export type SupportProgram = {
  id: string
  title: string
  /** Thời gian thực hiện, vd "01/2024 – 12/2024" (không có thì không hiện dòng phụ). */
  period?: string
  /** Chỉ hiện trên điện thoại: ảnh web vẽ 2 mục ở nhóm này, ảnh mobile vẽ 3. */
  mobileOnly?: boolean
}

export type ProgramGroup = { kind: ProgramKind; title: string; items: SupportProgram[] }
export type ProgramColumn = { level: ProgramLevel; title: string; groups: ProgramGroup[] }

const COLUMNS: ProgramColumn[] = [
  {
    level: 'trung-uong',
    title: 'Chương trình cấp Trung ương',
    groups: [
      {
        kind: 'chung',
        title: 'Chương trình hỗ trợ chung',
        items: [
          { id: 'tw-chuyen-doi-so', title: 'Hỗ trợ DNNVV chuyển đổi số' },
          { id: 'tw-nguon-nhan-luc', title: 'Hỗ trợ phát triển nguồn nhân lực' },
          { id: 'tw-tu-van', title: 'Hỗ trợ tư vấn và thông tin thị trường' },
        ],
      },
      {
        kind: 'trong-tam',
        title: 'Chương trình hỗ trợ trọng tâm',
        items: [
          { id: 'tw-khoi-nghiep', title: 'Hỗ trợ DNNVV khởi nghiệp sáng tạo' },
          { id: 'tw-cum-lien-ket', title: 'Hỗ trợ DNNVV tham gia cụm liên kết ngành, chuỗi giá trị' },
          { id: 'tw-ho-kinh-doanh', title: 'Hỗ trợ hộ kinh doanh chuyển đổi thành doanh nghiệp' },
        ],
      },
    ],
  },
  {
    level: 'dia-phuong',
    title: 'Chương trình cấp Địa phương',
    groups: [
      {
        kind: 'chung',
        title: 'Chương trình hỗ trợ chung',
        items: [
          { id: 'dp-yen-bai-2024', title: 'Hỗ trợ DNNVV năm 2024 tỉnh Yên Bái', period: '01/2024 – 12/2024' },
          { id: 'dp-tuyen-quang-2024', title: 'Hỗ trợ DNNVV năm 2024 tỉnh Tuyên Quang', period: '01/2024 – 12/2024' },
          {
            id: 'dp-tra-vinh-2024',
            title: 'Hỗ trợ DNNVV năm 2024 tỉnh Trà Vinh',
            period: '01/2024 – 12/2024',
            mobileOnly: true,
          },
        ],
      },
      {
        kind: 'trong-tam',
        title: 'Chương trình hỗ trợ trọng tâm',
        items: [
          { id: 'dp-cong-nghe', title: 'Hỗ trợ công nghệ và khởi nghiệp sáng tạo' },
          { id: 'dp-cum-lien-ket', title: 'Đề án hỗ trợ DNNVV tham gia cụm liên kết ngành, chuỗi giá trị' },
          {
            id: 'dp-vinh-long-2021-2025',
            title: 'Chương trình hỗ trợ khởi nghiệp tỉnh Vĩnh Long giai đoạn 2021 – 2025',
            period: '06/2021 – 12/2025',
          },
        ],
      },
    ],
  },
]

export async function getSupportPrograms(): Promise<ProgramColumn[]> {
  return COLUMNS
}
