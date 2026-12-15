'use client'

/**
 * Nút chia sẻ trang (Figma "Chia sẻ: Facebook / Zalo / Sao chép liên kết") ở khối Giới thiệu.
 * Client Component vì "Sao chép liên kết" cần navigator.clipboard và thông báo (App.useApp().message).
 * Link chia sẻ dựng từ URL tuyệt đối do trang truyền vào (absoluteUrl), không đọc window.location
 * lúc render để HTML server và client giống nhau (tránh lệch hydrate).
 *
 * @param url URL tuyệt đối của trang cần chia sẻ.
 * @param variant 'pill' (mặc định, trang Giới thiệu: chữ "Chia sẻ:" + nút viên thuốc) | 'outline' (ảnh "Chi tiết tin":
 *                nút viền xanh, không chữ "Chia sẻ:", ghi "Sao chép link").
 * @param withPrint Thêm nút "In" (window.print), như ảnh "Chi tiết tin".
 */

import { CopyOutlined, FacebookFilled, FacebookOutlined, LinkOutlined, MessageOutlined, PrinterOutlined, ShareAltOutlined } from '@ant-design/icons'
import { App } from '@/shared/components/ui/antd'

export function ShareButtons({
  url,
  variant = 'pill',
  withPrint,
}: {
  url: string
  variant?: 'pill' | 'outline'
  withPrint?: boolean
}) {
  const { message } = App.useApp()
  const encoded = encodeURIComponent(url)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      message.success('Đã sao chép liên kết')
    } catch {
      // Clipboard bị chặn (http thường, WebView cũ): báo để người dùng tự sao chép trên thanh địa chỉ.
      message.error('Không sao chép được, hãy sao chép trên thanh địa chỉ')
    }
  }

  // Bản viền (Tin tức): icon nét, nhãn ngắn "Sao chép link" theo ảnh thiết kế.
  if (variant === 'outline') {
    return (
      <div className="share-buttons is-outline">
        <a className="share-btn" href={`https://www.facebook.com/sharer/sharer.php?u=${encoded}`} target="_blank" rel="noopener noreferrer">
          <FacebookOutlined /> Facebook
        </a>
        {/* ponytail: như bản pill, link share_inline tạm thời; có OA của Cục thì đổi sang Zalo SDK. */}
        <a className="share-btn" href={`https://sp.zalo.me/share_inline?u=${encoded}`} target="_blank" rel="noopener noreferrer">
          <MessageOutlined /> Zalo
        </a>
        <button type="button" className="share-btn" onClick={copy}>
          <LinkOutlined /> Sao chép link
        </button>
        {withPrint && (
          <button type="button" className="share-btn" onClick={() => window.print()}>
            <PrinterOutlined /> In
          </button>
        )}
      </div>
    )
  }

  return (
    <div className="share-buttons">
      <span>Chia sẻ:</span>
      <a
        className="share-btn is-brand"
        href={`https://www.facebook.com/sharer/sharer.php?u=${encoded}`}
        target="_blank"
        rel="noopener noreferrer"
      >
        <FacebookFilled /> Facebook
      </a>
      {/* ponytail: Zalo không công bố link chia sẻ dạng URL; nút chính thức cần Zalo SDK + mã OA (data-oaid).
          Tạm dùng link share_inline phổ biến, khi có OA của Cục thì đổi sang SDK. */}
      <a
        className="share-btn is-brand"
        href={`https://sp.zalo.me/share_inline?u=${encoded}`}
        target="_blank"
        rel="noopener noreferrer"
      >
        <ShareAltOutlined /> Zalo
      </a>
      <button type="button" className="share-btn" onClick={copy}>
        {/* "liên kết" ẩn trên điện thoại (thiết kế mobile ghi "Sao chép", 3 nút chia đều 1 hàng). */}
        {/* Gói chung 1 span: nút là flex có gap, để rời thì khoảng trắng trước "liên kết" bị nhân đôi. */}
        <CopyOutlined />
        <span>
          Sao chép<span className="share-btn-long"> liên kết</span>
        </span>
      </button>
      {withPrint && (
        <button type="button" className="share-btn" onClick={() => window.print()}>
          <PrinterOutlined /> In
        </button>
      )}
    </div>
  )
}
