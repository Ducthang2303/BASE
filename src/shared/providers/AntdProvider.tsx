'use client'

/**
 * Provider antd cho toàn app (bọc trong app/layout.tsx):
 * - ConfigProvider: theme (styles/theme.ts) + ngôn ngữ tiếng Việt cho component antd.
 * - dayjs locale vi: tên tháng/thứ tiếng Việt trong DatePicker.
 * - <App>: để App.useApp() (message, notification, modal) dùng đúng theme/locale.
 * - Màn cảm ứng: chữ trong ô nhập 16px (xem touchTheme).
 */

import { App, ConfigProvider } from 'antd'
import viVN from 'antd/locale/vi_VN'
import dayjs from 'dayjs'
import 'dayjs/locale/vi'
import { useMemo } from 'react'
import { theme, touchInputFontSize } from '@/styles/theme'
import { useIsTouch } from '@/shared/hooks/useIsTouch'

// DatePicker hiển thị tên tháng/thứ tiếng Việt.
dayjs.locale('vi')

/** Các control có ô gõ chữ: iOS tự phóng to cả trang khi focus ô có chữ < 16px. */
const INPUT_COMPONENTS = ['Input', 'InputNumber', 'Select', 'DatePicker', 'TreeSelect', 'Cascader', 'Mentions'] as const

export function AntdProvider({ children }: { children: React.ReactNode }) {
  const touch = useIsTouch()
  // Chỉnh bằng token antd (không override class .ant-* trong CSS). Trên server/máy tính giữ theme gốc.
  const activeTheme = useMemo(
    () =>
      touch
        ? {
            ...theme,
            components: {
              ...theme.components,
              ...Object.fromEntries(
                INPUT_COMPONENTS.map((name) => [
                  name,
                  { ...theme.components?.[name], fontSize: touchInputFontSize },
                ]),
              ),
            },
          }
        : theme,
    [touch],
  )
  return (
    <ConfigProvider locale={viVN} theme={activeTheme}>
      {/* App: cho phép App.useApp() (message, notification, modal) dùng theme/locale ở trên. */}
      <App component={false}>{children}</App>
    </ConfigProvider>
  )
}
