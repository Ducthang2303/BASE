'use client'

/**
 * Hàng nút ở khối đầu trang chi tiết sự kiện (Figma 767:3627): Đăng ký tham dự, Thêm vào lịch (.ics), Yêu thích, Chia sẻ.
 * - Yêu thích: ponytail: chỉ đổi trạng thái tại trình duyệt, chưa lưu; khi có API thì gọi lưu/bỏ thích.
 * - Chia sẻ: navigator.share (điện thoại, app) nếu có, không thì sao chép liên kết.
 * @param url URL tuyệt đối của trang (server truyền, tránh đọc window lúc render).
 */

import { useState } from 'react'
import { CalendarOutlined, HeartFilled, HeartOutlined, ShareAltOutlined } from '@ant-design/icons'
import { App } from '@/shared/components/ui/antd'
import { AppButton } from '@/shared/components/ui/AppButton'
import type { EventItem } from '@/core/services/public-events'
import { downloadIcs } from '@/core/utils/helpers/calendar'
import { EventRegisterButton } from '@/features/su-kien/EventRegisterButton'

export function EventActions({ event, today, url }: { event: EventItem; today: string; url: string }) {
  const { message } = App.useApp()
  const [liked, setLiked] = useState(false)

  const share = async () => {
    if (navigator.share) {
      // Người dùng bấm Huỷ trên bảng chia sẻ cũng ném lỗi → bỏ qua.
      await navigator.share({ title: event.title, url }).catch(() => {})
      return
    }
    try {
      await navigator.clipboard.writeText(url)
      message.success('Đã sao chép liên kết sự kiện')
    } catch {
      message.error('Không sao chép được, hãy sao chép trên thanh địa chỉ')
    }
  }

  return (
    <div className="event-actions">
      <EventRegisterButton event={event} today={today} />
      <AppButton variant="primary-outline" leadingIcon={<CalendarOutlined />} label="Thêm vào lịch" onClick={() => downloadIcs(event, url)} />
      <AppButton
        variant="primary-outline"
        leadingIcon={liked ? <HeartFilled /> : <HeartOutlined />}
        label="Yêu thích"
        aria-pressed={liked}
        onClick={() => setLiked((v) => !v)}
      />
      <AppButton variant="primary-outline" leadingIcon={<ShareAltOutlined />} label="Chia sẻ" onClick={share} />
    </div>
  )
}
