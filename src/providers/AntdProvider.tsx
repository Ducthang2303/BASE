'use client'

import { ConfigProvider } from 'antd'
import viVN from 'antd/locale/vi_VN'
import { theme } from '@/config/theme'

export function AntdProvider({ children }: { children: React.ReactNode }) {
  return (
    <ConfigProvider locale={viVN} theme={theme}>
      {children}
    </ConfigProvider>
  )
}
