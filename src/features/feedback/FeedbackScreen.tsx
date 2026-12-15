'use client'

/**
 * Thân trang phản ánh, kiến nghị: hàng tab + nội dung bên trái, cột thông tin bên phải.
 * `loggedIn`: biểu mẫu điền sẵn thông tin tài khoản; không thì là biểu mẫu trống.
 */

import { CURRENT_DN_CONTACT, CURRENT_DN_USER } from '@/core/services/current-user'
import { PUBLIC_STATS } from '@/core/services/feedback'
import { EMPTY_FEEDBACK, FeedbackForm } from '@/features/feedback/FeedbackForm'
import { FeedbackSidebar } from '@/features/feedback/FeedbackSidebar'

const ACCOUNT_FEEDBACK = {
  ...EMPTY_FEEDBACK,
  ...CURRENT_DN_CONTACT,
  name: CURRENT_DN_USER.name,
  company: CURRENT_DN_USER.company,
}

export function FeedbackScreen({ loggedIn }: { loggedIn: boolean }) {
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
          <FeedbackForm
            key={String(loggedIn)}
            initial={loggedIn ? ACCOUNT_FEEDBACK : EMPTY_FEEDBACK}
            fromAccount={loggedIn}
          />
        </div>
        <FeedbackSidebar statsTitle="Thống kê phản ánh" stats={PUBLIC_STATS} />
      </div>
    </>
  )
}
