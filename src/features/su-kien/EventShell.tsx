'use client'

/**
 * Khung chung cho mọi trang quản lý sự kiện (/quan-ly-su-kien/...): dải tiêu đề (đường dẫn + h1 + nút thao tác)
 * và theme antd riêng của Figma "Sự kiện · Biên tập viên".
 * - Theme lồng (ConfigProvider) thay vì sửa styles/theme.ts: màn này dùng xanh #1458a8, ô nhập cao 40px,
 *   bo 6px theo Figma, khác phần còn lại của Cổng. Ưu tiên token; chỉ đè class .ant-* (globals.css, nhóm .ev-*)
 *   khi antd không có token tương ứng (đệm ô bảng, viền nút primary-outline, phân trang).
 * - Cảm ứng: lồng thêm TOUCH_THEME (ô nhập / nút cao 44 như Figma mobile).
 * - subnav: menu con (Danh sách sự kiện, DN tham dự, Đơn vị, Hình thức, Thẻ), tô mục theo URL; điện thoại là chip cuộn ngang.
 * - Điện thoại (≤ 860px): đường dẫn ẩn, hiện nút "‹" quay lại cạnh tiêu đề (Figma mobile "‹ Quản lý sự kiện").
 */

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ConfigProvider } from '@/shared/components/ui/antd'
import { Breadcrumb } from '@/shared/components/ui/Breadcrumb'
import { SvgIcon, type SvgIconName } from '@/shared/components/ui/SvgIcon'
import { useIsTouch } from '@/shared/hooks/useIsTouch'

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
    // Nền mờ sau modal / bottom sheet (Figma #0a1f3d 55%); một token thay vì đặt styles.mask từng hộp thoại.
    colorBgMask: 'rgba(10,31,61,.55)',
    // Ô ngày bị khoá (hẹn giờ đăng khi chọn "Đăng ngay"): Figma nền #f2f5f9.
    colorBgContainerDisabled: '#f2f5f9',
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
      // Figma: chữ ô #2b4a6b, đầu cột đậm 700 (antd mặc định colorText / 600).
      colorText: '#2b4a6b',
      fontWeightStrong: 700,
      // Cột ô chọn (màn Thẻ sự kiện) rộng 46px như Figma; mặc định antd = controlHeight.
      selectionColumnWidth: 46,
    },
    // Figma: chữ nút Inter Semi Bold (600); antd mặc định 400 nên nút trông mảnh hơn thiết kế.
    // Nút lg (nút rộng trên điện thoại): Figma cao 48, chữ 14, bo 6; antd tự suy ra 50 / 16 / 8.
    // Nút sm (Xem xét, Tạo bài tổng hợp trong bảng): Figma đệm ngang 12 = 11 + viền 1 (antd mặc định 7).
    Button: { fontWeight: 600, controlHeightLG: 48, contentFontSizeLG: 14, borderRadiusLG: 6, paddingInlineSM: 11 },
    // Figma tab: mỗi tab đệm 12/16, sát nhau (gutter 0), gạch đỏ 3px, đường đáy #cbddec, cách khối dưới đúng khe 20 của
    // .ev-body (horizontalMargin 0). Tab khoá (Bài tổng hợp trước khi kết thúc) chữ #a9b6c5.
    Tabs: {
      itemColor: '#5d738f',
      itemSelectedColor: '#c8102e',
      inkBarColor: '#c8102e',
      titleFontSize: 14,
      horizontalItemPadding: '12px 16px',
      horizontalItemGutter: 0,
      horizontalMargin: '0',
      lineWidthBold: 3,
      colorBorderSecondary: '#cbddec',
      colorTextDisabled: '#a9b6c5',
    },
    // Tab điện thoại (Segmented, Figma mobile): rãnh #e6ecf2 đệm 4 bo 8, mục cao 40 (= 48 − 2×4) bo 6;
    // chữ đậm đặt ở CSS .ev-seg vì antd không có token độ đậm.
    Segmented: {
      trackBg: '#e6ecf2',
      trackPadding: 4,
      itemColor: '#5d738f',
      itemHoverColor: '#1458a8',
      itemSelectedColor: '#1458a8',
      itemSelectedBg: '#fff',
      borderRadius: 8,
      borderRadiusSM: 6,
      controlHeight: 48,
    },
    // Công tắc Figma 40×24, núm 20, tắt màu #c9d3de (antd 44×22, núm 18, xám đen mờ).
    Switch: { trackHeight: 24, trackMinWidth: 40, handleSize: 20, colorTextQuaternary: '#c9d3de', colorTextTertiary: '#b5c3d1' },
    // Figma: ô chọn 18px viền #8a9bb0; radio chọn = nền trắng, viền + chấm xanh 10px (kiểu wireframe), cách nhau 20px.
    Checkbox: { controlInteractiveSize: 18, colorBorder: '#8a9bb0' },
    Radio: { wireframe: true, radioSize: 18, dotSize: 10, wrapperMarginInlineEnd: 20, colorBorder: '#8a9bb0' },
    // Mũi tên ô chọn 16px màu #5d738f (antd 12px, xám nhạt).
    Select: { colorTextQuaternary: '#5d738f', fontSizeIcon: 16 },
    Breadcrumb: {
      fontSize: 12,
      lineHeight: 1.25,
      itemColor: '#5d738f',
      linkColor: '#5d738f',
      separatorColor: '#5d738f',
      lastItemColor: '#1f3a5a',
      separatorMargin: 8,
    },
  },
}

/** Cảm ứng (Figma mobile): ô nhập / nút cao 44 thay vì 40, để dễ chạm. */
const TOUCH_THEME = { token: { controlHeight: 44 } }

/** Menu con của Quản lý sự kiện (Figma "Menu con"); nhãn ngắn dùng cho hàng chip trên điện thoại. */
const SUBNAV = [
  { href: EVENTS_PATH, label: 'Danh sách sự kiện', short: 'Sự kiện', icon: 'calendar' },
  { href: `${EVENTS_PATH}/doanh-nghiep`, label: 'Danh sách doanh nghiệp tham dự', short: 'DN tham dự', icon: 'users' },
  { href: `${EVENTS_PATH}/don-vi`, label: 'Đơn vị tổ chức', short: 'Đơn vị tổ chức', icon: 'building' },
  { href: `${EVENTS_PATH}/hinh-thuc`, label: 'Hình thức tổ chức', short: 'Hình thức', icon: 'layers' },
  { href: `${EVENTS_PATH}/the`, label: 'Thẻ sự kiện', short: 'Thẻ sự kiện', icon: 'tag' },
] as const satisfies { href: string; label: string; short: string; icon: SvgIconName }[]

export type EventShellProps = {
  title: string
  /** Hiện menu con (danh sách sự kiện và các danh mục); các trang chi tiết / form không cần. */
  subnav?: boolean
  /** Mục đường dẫn sau "Trang chủ › Quản trị nội dung"; mục cuối không có href. */
  crumbs?: { name: string; href?: string }[]
  /** Nút "‹" trên điện thoại; mặc định về danh sách sự kiện. */
  backHref?: string
  actions?: React.ReactNode
  children: React.ReactNode
}

export function EventShell({ title, subnav, crumbs = [], backHref = EVENTS_PATH, actions, children }: EventShellProps) {
  const pathname = usePathname()
  const touch = useIsTouch()
  return (
    // breadcrumb "›" như Figma (antd mặc định "/"). Theme cảm ứng lồng trong: server luôn false nên không lệch hydrate.
    // Icon cuối ô chọn / ô ngày: chevron và lịch nét 2px của Figma thay DownOutlined / CalendarOutlined mặc định của antd;
    // màu xám lấy từ colorTextQuaternary (token Select ở EVENT_THEME). Ô khoảng ngày nối bằng "–" như Figma.
    <ConfigProvider
      theme={EVENT_THEME}
      breadcrumb={{ separator: '›' }}
      select={{ suffixIcon: <SvgIcon name="chevron-down" /> }}
      datePicker={{ suffixIcon: <SvgIcon name="calendar" /> }}
      rangePicker={{ separator: '–' }}
    >
      <ConfigProvider theme={touch ? TOUCH_THEME : undefined}>
      <div className="ev-page">
        <div className="ev-head">
          <div className="container-wide ev-head-inner">
            <div className="ev-head-title">
              <div className="ev-crumbs">
                <Breadcrumb items={[{ name: 'Trang chủ', href: '/' }, { name: 'Quản trị nội dung' }, ...crumbs]} />
              </div>
              <h1>
                <Link href={backHref} className="ev-back" aria-label="Quay lại">
                  {/* Chevron nét 2px của Figma (LeftOutlined antd nét mảnh); giữ 16px để không phóng dày nét. */}
                  <SvgIcon name="chevron-left" />
                </Link>
                {title}
              </h1>
            </div>
            {actions && <div className="ev-head-actions">{actions}</div>}
          </div>
        </div>
        <div className="container-wide ev-body">
          {subnav && (
            <nav className="ev-subnav" aria-label="Quản lý sự kiện">
              {SUBNAV.map((s) => (
                <Link key={s.href} href={s.href} className={pathname === s.href ? 'is-active' : undefined} aria-current={pathname === s.href ? 'page' : undefined}>
                  <SvgIcon name={s.icon} />
                  <span className="ev-subnav-long">{s.label}</span>
                  <span className="ev-subnav-short">{s.short}</span>
                </Link>
              ))}
            </nav>
          )}
          {children}
        </div>
      </div>
      </ConfigProvider>
    </ConfigProvider>
  )
}
