'use client'

/**
 * Hàng "Chia sẻ bài viết" cuối bài tổng hợp sự kiện (Figma 797:5240): Facebook, Zalo, Sao chép liên kết, In.
 * Khác ShareButtons (trang Giới thiệu) ở bố cục nút viền + có nút In, nên viết riêng; link chia sẻ giống ShareButtons.
 * @param url URL tuyệt đối của bài (server truyền, tránh đọc window lúc render).
 */

import { FileOutlined, PrinterOutlined, ShareAltOutlined } from '@ant-design/icons'
import { App } from '@/shared/components/ui/antd'

export function ReportShare({ url }: { url: string }) {
  const { message } = App.useApp()
  const encoded = encodeURIComponent(url)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      message.success('Đã sao chép liên kết')
    } catch {
      message.error('Không sao chép được, hãy sao chép trên thanh địa chỉ')
    }
  }

  return (
    <div className="report-share">
      <span>Chia sẻ bài viết</span>
      <div>
        <a className="dn-action" href={`https://www.facebook.com/sharer/sharer.php?u=${encoded}`} target="_blank" rel="noopener noreferrer">
          <ShareAltOutlined /> Facebook
        </a>
        {/* ponytail: như ShareButtons, link share_inline tạm thời; có OA của Cục thì đổi sang Zalo SDK. */}
        <a className="dn-action" href={`https://sp.zalo.me/share_inline?u=${encoded}`} target="_blank" rel="noopener noreferrer">
          <ShareAltOutlined /> Zalo
        </a>
        <button type="button" className="dn-action" onClick={copy}>
          <FileOutlined /> Sao chép liên kết
        </button>
        <button type="button" className="dn-action" onClick={() => window.print()}>
          <PrinterOutlined /> In
        </button>
      </div>
    </div>
  )
}

/**
 * Link "Chia sẻ" ở dòng thông tin bài trên điện thoại (Figma mobile): mở bảng chia sẻ của máy (navigator.share),
 * máy không hỗ trợ thì sao chép liên kết. Máy tính ẩn (CSS), dùng hàng ReportShare cuối bài.
 */
export function ShareLink({ url, title }: { url: string; title: string }) {
  const { message } = App.useApp()
  const share = async () => {
    if (navigator.share) {
      // Người dùng đóng bảng chia sẻ cũng ném lỗi: bỏ qua.
      await navigator.share({ title, url }).catch(() => {})
      return
    }
    try {
      await navigator.clipboard.writeText(url)
      message.success('Đã sao chép liên kết')
    } catch {
      message.error('Không sao chép được, hãy sao chép trên thanh địa chỉ')
    }
  }
  return (
    <button type="button" className="report-sharelink" onClick={share}>
      <ShareAltOutlined /> Chia sẻ
    </button>
  )
}
