'use client'

/**
 * Provider antd cho toàn app (bọc trong app/layout.tsx):
 * - ConfigProvider: theme (styles/theme.ts) + ngôn ngữ tiếng Việt cho component antd.
 * - dayjs locale vi: tên tháng/thứ tiếng Việt trong DatePicker.
 * - <App>: để App.useApp() (message, notification, modal) dùng đúng theme/locale.
 */

import { App, ConfigProvider } from 'antd'
import viVN from 'antd/locale/vi_VN'
import dayjs from 'dayjs'
import 'dayjs/locale/vi'
import { theme } from '@/styles/theme'

// DatePicker hiển thị tên tháng/thứ tiếng Việt.
dayjs.locale('vi')

export function AntdProvider({ children }: { children: React.ReactNode }) {
  return (
    <ConfigProvider locale={viVN} theme={theme}>
      {/* App: cho phép App.useApp() (message, notification, modal) dùng theme/locale ở trên. */}
      <App component={false}>{children}</App>
    </ConfigProvider>
  )
}
