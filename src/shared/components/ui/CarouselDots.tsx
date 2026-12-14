'use client'

/**
 * Chấm vị trí cho một danh sách cuộn ngang (scroll-snap), vd sự kiện trang chủ trên điện thoại (Figma mobile).
 * Danh sách vẫn là HTML thuần của Server Component; component này chỉ nghe sự kiện scroll của phần tử
 * có id = targetId để tô chấm đang xem, bấm chấm thì cuộn tới thẻ đó.
 * Ẩn/hiện bằng CSS của trang (className): máy tính không cuộn ngang thì ẩn đi.
 *
 * @param targetId id của phần tử cuộn ngang (mỗi con rộng bằng khung).
 * @param count    Số thẻ.
 */

import { useEffect, useState } from 'react'

type Props = { targetId: string; count: number; className?: string }

export function CarouselDots({ targetId, count, className }: Props) {
  const [active, setActive] = useState(0)

  useEffect(() => {
    const el = document.getElementById(targetId)
    if (!el) return
    // Thẻ rộng bằng khung nên vị trí = scrollLeft / clientWidth, làm tròn tới thẻ gần nhất.
    const onScroll = () => setActive(Math.round(el.scrollLeft / Math.max(el.clientWidth, 1)))
    el.addEventListener('scroll', onScroll, { passive: true })
    return () => el.removeEventListener('scroll', onScroll)
  }, [targetId])

  const go = (i: number) => {
    const el = document.getElementById(targetId)
    el?.scrollTo({ left: i * el.clientWidth, behavior: 'smooth' })
  }

  return (
    <div className={`carousel-dots${className ? ` ${className}` : ''}`}>
      {Array.from({ length: count }, (_, i) => (
        <button
          key={i}
          type="button"
          className={i === active ? 'is-active' : undefined}
          aria-label={`Xem mục ${i + 1}`}
          aria-current={i === active ? 'true' : undefined}
          onClick={() => go(i)}
        />
      ))}
    </div>
  )
}
