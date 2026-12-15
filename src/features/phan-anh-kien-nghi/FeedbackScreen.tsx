'use client'

/**
 * Thân trang phản ánh, kiến nghị: hàng tab + nội dung bên trái, cột thông tin bên phải.
 * `loggedIn` (có tài khoản và URL không có ?mau=trong): biểu mẫu điền sẵn thông tin tài khoản và có tab "Phản ánh của tôi"; không thì chỉ biểu mẫu trống.
 * Danh sách của tôi là dữ liệu mẫu giữ trên trang: gửi mới / sửa / xoá mất khi tải lại.
 */

import { useState, useSyncExternalStore } from 'react'
import { CURRENT_DN_CONTACT, CURRENT_DN_USER } from '@/core/services/current-user'
import { PUBLIC_STATS } from '@/core/services/feedback'
import { EMPTY_FEEDBACK, FeedbackForm } from '@/features/phan-anh-kien-nghi/FeedbackForm'
import { FeedbackSidebar } from '@/features/phan-anh-kien-nghi/FeedbackSidebar'
import { MyFeedbackList } from '@/features/phan-anh-kien-nghi/MyFeedbackList'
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

const noSubscribe = () => () => {}

/**
 * Query string đọc ở client: server trả chuỗi rỗng nên HTML tĩnh là biểu mẫu mặc định, hydrate xong mới đổi.
 * Không dùng searchParams ở page (trang sẽ render lại mỗi lượt) hay useSearchParams (HTML tĩnh mất biểu mẫu).
 */
const useQuery = () => new URLSearchParams(useSyncExternalStore(noSubscribe, () => window.location.search, () => ''))

export function FeedbackScreen({ hasAccount, initialItems }: { hasAccount: boolean; initialItems: FeedbackItem[] }) {
  const query = useQuery()
  const loggedIn = hasAccount && query.get('mau') !== 'trong'
  // Người dùng chưa bấm tab nào thì theo ?tab trên URL.
  const [picked, setTab] = useState<FeedbackTab | null>(null)
  const tab: FeedbackTab = loggedIn ? (picked ?? (query.get('tab') === 'cua-toi' ? 'mine' : 'form')) : 'form'
  const [items, setItems] = useState(initialItems)
  // Phản ánh đang sửa: biểu mẫu được điền lại tiêu đề, nội dung của nó.
  const [editing, setEditing] = useState<FeedbackItem | null>(null)

  const changeTab = (next: FeedbackTab) => {
    // Biểu mẫu trống chỉ có một tab; đổi URL ở đây sẽ làm mất ?mau=trong.
    if (!loggedIn) return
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
      // Khi tắt REQUIRE_VALIDATION tiêu đề có thể rỗng: thẻ vẫn cần một dòng tên.
      setItems((list) => [{ code, title: title || '(Chưa có tiêu đề)', content, date: today(), status: 'pending' }, ...list])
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
            // Đổi biến thể hoặc phản ánh đang sửa thì dựng lại biểu mẫu với giá trị mới.
            key={`${loggedIn}-${editing?.code ?? 'new'}`}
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
