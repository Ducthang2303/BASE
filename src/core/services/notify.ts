/**
 * Hiện thông báo (toast) từ code không phải component, vd interceptor trong axiosClient.
 * Bên NKT dùng toast của react-toastify; ở đây dùng `message` của antd để không thêm thư viện.
 *
 * Vì sao cần file này: `message.error()` gọi tĩnh không ăn theme/locale của ConfigProvider (antd cảnh báo).
 * AntdProvider render <NotifyBridge/> để gán instance lấy từ App.useApp(); chưa gán thì tạm dùng bản tĩnh.
 */

import { message } from 'antd'
import type { MessageInstance } from 'antd/es/message/interface'

let instance: MessageInstance | null = null

/** Gọi một lần trong AntdProvider (qua NotifyBridge). */
export function setNotifyInstance(next: MessageInstance) {
  instance = next
}

const current = () => instance ?? message

export const notify = {
  success: (content: string) => current().success(content),
  error: (content: string) => current().error(content),
  warning: (content: string) => current().warning(content),
  info: (content: string) => current().info(content),
}
