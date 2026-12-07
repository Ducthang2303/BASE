'use client'

/**
 * Provider antd cho toàn app (bọc trong app/layout.tsx):
 * - ConfigProvider: theme (styles/theme.ts) + ngôn ngữ tiếng Việt cho component antd.
 * - dayjs locale vi: tên tháng/thứ tiếng Việt trong DatePicker.
 * - <App>: để App.useApp() (message, notification, modal) dùng đúng theme/locale.
 * - NotifyBridge: đưa `message` của App.useApp() cho notify (core/services/notify.ts),
 *   để code ngoài component (axiosClient) hiện toast đúng theme.
 */

import { useEffect } from 'react'
import { App, ConfigProvider } from 'antd'
import viVN from 'antd/locale/vi_VN'
import dayjs from 'dayjs'
import 'dayjs/locale/vi'
import { theme } from '@/styles/theme'
import { setNotifyInstance } from '@/core/services/notify'

// DatePicker hiển thị tên tháng/thứ tiếng Việt.
dayjs.locale('vi')

/** Không render gì; chỉ lấy message instance từ context <App> và gán cho notify. */
function NotifyBridge() {
  const { message } = App.useApp()
  useEffect(() => setNotifyInstance(message), [message])
  return null
}

export function AntdProvider({ children }: { children: React.ReactNode }) {
  return (
    <ConfigProvider locale={viVN} theme={theme}>
      {/* App: cho phép App.useApp() (message, notification, modal) dùng theme/locale ở trên. */}
      <App component={false}>
        <NotifyBridge />
        {children}
      </App>
    </ConfigProvider>
  )
}
