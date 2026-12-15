'use client'

/**
 * Hai nút của trang chi tiết ấn phẩm: "Tải về (PDF · dung lượng)" và "Xem trực tuyến" (features/market-info/PublicationDetail).
 * Tách riêng vì cần onClick (client), phần còn lại của trang là Server Component.
 * ponytail: dữ liệu mẫu chưa có tệp PDF thật nên bấm chỉ hiện thông báo; khi có API đổi thành href tới tệp.
 */

import { DownloadOutlined, EyeOutlined } from '@ant-design/icons'
import { App } from '@/shared/components/ui/antd'
import { AppButton } from '@/shared/components/ui/AppButton'

export function PublicationActions({ size }: { size: string }) {
  const { message } = App.useApp()
  const notReady = () => message.info('Tệp PDF mẫu, chưa có tệp thật')
  return (
    <div className="pd-actions">
      <AppButton leadingIcon={<DownloadOutlined />} label={`Tải về (PDF · ${size})`} onClick={notReady} />
      <AppButton variant="primary-outline" leadingIcon={<EyeOutlined />} label="Xem trực tuyến" onClick={notReady} />
    </div>
  )
}
