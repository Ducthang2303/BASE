'use client'

/**
 * Khung chung cho mọi trang quản lý sự kiện (/quan-ly-su-kien/...): dải tiêu đề (đường dẫn + h1 + nút thao tác)
 * và theme antd riêng của Figma "Sự kiện · Biên tập viên".
 * - Theme lồng (ConfigProvider) thay vì sửa styles/theme.ts: màn này dùng xanh #1458a8, ô nhập cao 40px,
 *   bo 6px theo Figma, khác phần còn lại của Cổng. Không override class .ant-*.
 * - Điện thoại (≤ 860px): đường dẫn ẩn, hiện nút "‹" quay lại cạnh tiêu đề (Figma mobile "‹ Quản lý sự kiện").
 */

import Link from 'next/link'
import { LeftOutlined } from '@ant-design/icons'
import { ConfigProvider } from '@/shared/components/ui/antd'
import { Breadcrumb } from '@/shared/components/ui/Breadcrumb'

export const EVENTS_PATH = '/quan-ly-su-kien'
/** Màn Kiểm duyệt nội dung (phê duyệt sự kiện và bài tổng hợp), dùng chung khung này. */
export const REVIEW_PATH = '/phe-duyet-su-kien'

const EVENT_THEME = {
  token: {
    colorPrimary: '#1458a8',
    colorSuccess: '#1d8a5b',
    colorError: '#c8102e',
    colorWarning: '#9a6200',
    colorText: '#1f3a5a',
    colorTextPlaceholder: '#8a9bb0',
    colorBorder: '#cbddec',
    borderRadius: 6,
    controlHeight: 40,
    controlHeightSM: 32,
    // AppButton variant "success" dùng màu preset green của antd: đổi seed để ra xanh lá Figma #1d8a5b.
    green: '#1d8a5b',
  },
  components: {
    Table: {
      headerBg: '#e7f2fc',
      headerColor: '#082f64',
      headerSplitColor: 'transparent',
      borderColor: '#e2ebf5',
      cellFontSize: 13,
      cellPaddingBlock: 12,
      cellPaddingInline: 12,
      rowHoverBg: '#f4f9fe',
    },
    Tabs: { itemColor: '#5d738f', itemSelectedColor: '#c8102e', inkBarColor: '#c8102e', titleFontSize: 14 },
  },
}

export type EventShellProps = {
  title: string
  /** Mục đường dẫn sau "Trang chủ › Quản trị nội dung"; mục cuối không có href. */
  crumbs?: { name: string; href?: string }[]
  /** Nút "‹" trên điện thoại; mặc định về danh sách sự kiện. */
  backHref?: string
  actions?: React.ReactNode
  children: React.ReactNode
}

export function EventShell({ title, crumbs = [], backHref = EVENTS_PATH, actions, children }: EventShellProps) {
  return (
    <ConfigProvider theme={EVENT_THEME}>
      <div className="ev-page">
        <div className="ev-head">
          <div className="container-wide ev-head-inner">
            <div className="ev-head-title">
              <div className="ev-crumbs">
                <Breadcrumb items={[{ name: 'Trang chủ', href: '/' }, { name: 'Quản trị nội dung' }, ...crumbs]} />
              </div>
              <h1>
                <Link href={backHref} className="ev-back" aria-label="Quay lại">
                  <LeftOutlined />
                </Link>
                {title}
              </h1>
            </div>
            {actions && <div className="ev-head-actions">{actions}</div>}
          </div>
        </div>
        <div className="container-wide ev-body">{children}</div>
      </div>
    </ConfigProvider>
  )
}
