'use client'

/**
 * Thân trang phản ánh, kiến nghị: hàng tab + nội dung bên trái, cột thông tin bên phải.
 * `loggedIn`: biểu mẫu điền sẵn thông tin tài khoản và có tab "Phản ánh của tôi"; không thì chỉ biểu mẫu trống.
 * Danh sách của tôi là dữ liệu mẫu giữ trên trang: gửi mới / sửa / xoá mất khi tải lại.
 */

import { useState } from 'react'
import { CURRENT_DN_CONTACT, CURRENT_DN_USER } from '@/core/services/current-user'
import { PUBLIC_STATS } from '@/core/services/feedback'
import { EMPTY_FEEDBACK, FeedbackForm } from '@/features/feedback/FeedbackForm'
import { FeedbackSidebar } from '@/features/feedback/FeedbackSidebar'
import { MyFeedbackList } from '@/features/feedback/MyFeedbackList'
import type { FeedbackInput, FeedbackItem, FeedbackStat } from '@/core/types/feedback'

const ACCOUNT_FEEDBACK: FeedbackInput = {
  ...EMPTY_FEEDBACK,
  ...CURRENT_DN_CONTACT,
  name: CURRENT_DN_USER.name,
  company: CURRENT_DN_USER.company,
}

export type FeedbackTab = 'form' | 'mine'

const myStats = (items: FeedbackItem[]): FeedbackStat[] => [
  { label: 'Đã gửi', value: String(items.length), tone: 'ink' },
  { label: 'Chờ tiếp nhận', value: String(items.filter((i) => i.status === 'pending').length), tone: 'blue' },
  { label: 'Đang xử lý', value: String(items.filter((i) => i.status === 'processing').length), tone: 'purple' },
  { label: 'Đã xử lý', value: String(items.filter((i) => i.status === 'done').length), tone: 'green' },
]

/** Ngày hôm nay dạng `DD/MM/YYYY`; chỉ gọi trong sự kiện người dùng nên không lệch hydrate. */
const today = () => new Date().toLocaleDateString('en-GB')

export function FeedbackScreen({
  loggedIn,
  initialTab,
  initialItems,
}: {
  loggedIn: boolean
  initialTab: FeedbackTab
  initialItems: FeedbackItem[]
}) {
  const [tab, setTab] = useState<FeedbackTab>(loggedIn ? initialTab : 'form')
  const [items, setItems] = useState(initialItems)
  // Phản ánh đang sửa: biểu mẫu được điền lại tiêu đề, nội dung của nó.
  const [editing, setEditing] = useState<FeedbackItem | null>(null)

  const changeTab = (next: FeedbackTab) => {
    setTab(next)
    window.history.replaceState(null, '', next === 'mine' ? '?tab=cua-toi' : window.location.pathname)
  }

  const submit = ({ title, content }: FeedbackInput) => {
    if (!loggedIn) return
    if (editing) {
      setItems((list) => list.map((i) => (i.code === editing.code ? { ...i, title, content } : i)))
      setEditing(null)
    } else {
      const last = Math.max(0, ...items.map((i) => Number(i.code.slice(-5))))
      const code = `PA-2026-${String(last + 1).padStart(5, '0')}`
      setItems((list) => [{ code, title, content, date: today(), status: 'pending' }, ...list])
    }
    changeTab('mine')
  }

  const tabs: { key: FeedbackTab; web: string; mobile: string }[] = [
    { key: 'form', web: 'Gửi phản ánh, kiến nghị', mobile: 'Gửi phản ánh' },
    ...(loggedIn
      ? [{ key: 'mine' as const, web: `Phản ánh của tôi (${items.length})`, mobile: `Của tôi (${items.length})` }]
      : []),
  ]

  return (
    <div className="container fb-layout">
      <div className="fb-main">
        <div className="fb-tabs" role="tablist" aria-label="Phản ánh, kiến nghị">
          {tabs.map((t) => (
            <button key={t.key} type="button" role="tab" aria-selected={tab === t.key} onClick={() => changeTab(t.key)}>
              <span className="fb-web">{t.web}</span>
              <span className="fb-mobile">{t.mobile}</span>
            </button>
          ))}
        </div>

        {/* Ẩn bằng hidden thay vì gỡ: chuyển tab không mất nội dung đang gõ dở. */}
        <div hidden={tab !== 'form'}>
          <FeedbackForm
            // Đổi phản ánh đang sửa thì dựng lại biểu mẫu với giá trị mới.
            key={editing?.code ?? 'new'}
            initial={
              editing
                ? { ...ACCOUNT_FEEDBACK, title: editing.title, content: editing.content }
                : loggedIn
                  ? ACCOUNT_FEEDBACK
                  : EMPTY_FEEDBACK
            }
            fromAccount={loggedIn}
            onSubmit={submit}
          />
        </div>

        {tab === 'mine' && (
          <MyFeedbackList
            items={items}
            onCreate={() => {
              setEditing(null)
              changeTab('form')
            }}
            onEdit={(item) => {
              setEditing(item)
              changeTab('form')
            }}
            onDelete={(code) => setItems((list) => list.filter((i) => i.code !== code))}
          />
        )}
      </div>
      <FeedbackSidebar
        statsTitle={tab === 'mine' ? 'Thống kê của tôi' : 'Thống kê phản ánh'}
        stats={tab === 'mine' ? myStats(items) : PUBLIC_STATS}
      />
    </div>
  )
}
