'use client'

/** Thân trang phản ánh, kiến nghị: hàng tab + nội dung bên trái, cột thông tin bên phải. */

import { PUBLIC_STATS } from '@/core/services/feedback'
import { FeedbackForm } from '@/features/feedback/FeedbackForm'
import { FeedbackSidebar } from '@/features/feedback/FeedbackSidebar'

export function FeedbackScreen() {
  return (
    <>
      <div className="container fb-layout">
        <div className="fb-main">
          <div className="fb-tabs" role="tablist" aria-label="Phản ánh, kiến nghị">
            <button type="button" role="tab" aria-selected>
              <span className="fb-web">Gửi phản ánh, kiến nghị</span>
              <span className="fb-mobile">Gửi phản ánh</span>
            </button>
          </div>
          <FeedbackForm />
        </div>
        <FeedbackSidebar statsTitle="Thống kê phản ánh" stats={PUBLIC_STATS} />
      </div>
    </>
  )
}
