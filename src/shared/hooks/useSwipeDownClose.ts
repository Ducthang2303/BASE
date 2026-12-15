'use client'

/**
 * Vuốt xuống để đóng bảng trượt từ đáy (Drawer placement="bottom") trên điện thoại, như bấm nút ×.
 * Dùng ở các bảng lọc: Hồ sơ doanh nghiệp, Báo cáo ngành / thị trường, Phản ánh của tôi, Sự kiện của doanh nghiệp.
 *
 * Cách nhận cử chỉ: chạm bắt đầu ở đầu bảng (thanh kéo, tiêu đề) hoặc ở thân bảng khi thân đang cuộn ở đỉnh, rồi kéo
 * xuống quá ngưỡng, chủ yếu theo chiều dọc. Thân đang cuộn giữa chừng thì vuốt xuống là cuộn lên, không đóng.
 * Không có hiệu ứng kéo theo ngón tay: đủ ngưỡng thì gọi onClose, Drawer tự chạy hiệu ứng đóng.
 *
 * @param open      Bảng đang mở (chỉ nghe cảm ứng khi mở).
 * @param onClose   Hàm đóng, giống onClose của Drawer.
 * @param className Class đặt trên Drawer (className của antd nằm trên .ant-drawer-section), vd "br-sheet".
 */

import { useEffect, useRef } from 'react'

/** Quãng kéo xuống (px) để coi là muốn đóng. */
const THRESHOLD = 70

export function useSwipeDownClose(open: boolean, onClose: () => void, className: string) {
  // Giữ hàm đóng mới nhất mà không phải đăng ký lại lắng nghe mỗi lần render.
  const closeRef = useRef(onClose)
  useEffect(() => {
    closeRef.current = onClose
  })

  useEffect(() => {
    if (!open) return
    let startX = 0
    let startY: number | null = null

    const onStart = (e: TouchEvent) => {
      startY = null
      const target = e.target as HTMLElement | null
      const section = target?.closest(`.${className}`)
      if (!section) return
      const body = section.querySelector('.ant-drawer-body')
      // Bắt đầu trong thân đang cuộn giữa chừng thì để cuộn, không đóng.
      if (body?.contains(target) && body.scrollTop > 0) return
      startX = e.touches[0].clientX
      startY = e.touches[0].clientY
    }

    const onMove = (e: TouchEvent) => {
      if (startY === null) return
      const dy = e.touches[0].clientY - startY
      const dx = Math.abs(e.touches[0].clientX - startX)
      if (dy > THRESHOLD && dy > dx * 1.5) {
        startY = null
        closeRef.current()
      }
    }

    const onEnd = () => {
      startY = null
    }

    document.addEventListener('touchstart', onStart, { passive: true })
    document.addEventListener('touchmove', onMove, { passive: true })
    document.addEventListener('touchend', onEnd, { passive: true })
    document.addEventListener('touchcancel', onEnd, { passive: true })
    return () => {
      document.removeEventListener('touchstart', onStart)
      document.removeEventListener('touchmove', onMove)
      document.removeEventListener('touchend', onEnd)
      document.removeEventListener('touchcancel', onEnd)
    }
  }, [open, className])
}
