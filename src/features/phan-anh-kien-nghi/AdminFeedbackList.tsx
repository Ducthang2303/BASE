'use client'

/**
 * Màn "Tiếp nhận phản ánh, kiến nghị" của Quản trị hệ thống (Figma "MH 05"): ô thống kê, tìm kiếm,
 * In/Kết xuất, bảng chọn nhiều + Tiếp nhận / Từ chối. Điện thoại: bảng thành thẻ (cùng render, CSS chọn bản).
 * Dữ liệu mẫu: tiếp nhận / từ chối chỉ đổi trên trang, chưa hỏi xác nhận (làm sau).
 */

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  CheckOutlined,
  CloseOutlined,
  EyeOutlined,
  FileExcelOutlined,
  PrinterOutlined,
  ReloadOutlined,
  SearchOutlined,
} from '@ant-design/icons'
import { App, Checkbox, Table, type TableColumnsType } from '@/shared/components/ui/antd'
import { AppButton } from '@/shared/components/ui/AppButton'
import { AppInputDate } from '@/shared/components/ui/AppInputDate'
import { AppPagination } from '@/shared/components/ui/AppPagination'
import { AppSearch } from '@/shared/components/ui/AppSearch'
import { AppSelect } from '@/shared/components/ui/AppSelect'
import { SectionCard } from '@/shared/components/ui/SectionCard'
import { useIsTouch } from '@/shared/hooks/useIsTouch'
import { downloadCsv } from '@/features/su-kien/parts'
import {
  ADMIN_STATUS_LABELS,
  ADMIN_TOTALS,
  DEMO_TODAY,
  FEEDBACK_AGENCIES,
  FEEDBACK_FIELDS,
} from '@/core/services/feedback-admin'
import { normalizeText } from '@/core/utils/helpers/slugify'
import type { AdminFeedback, AdminFeedbackStatus } from '@/core/types/feedback'

const PAGE_SIZE = 5
const PATH = '/tiep-nhan-phan-anh'

type Filters = { keyword: string; field: string | null; agency: string | null; range: string }
const EMPTY: Filters = { keyword: '', field: null, agency: null, range: '' }

/** `DD/MM/YYYY` → số `YYYYMMDD` để so sánh. */
const dateNum = (s: string) => Number(s.trim().split('/').reverse().join(''))
const hrefOf = (code: string) => `${PATH}/${code.toLowerCase()}`
const options = (list: string[]) => list.map((v) => ({ value: v, label: v }))

export function AdminFeedbackList({ initialItems }: { initialItems: AdminFeedback[] }) {
  const { message } = App.useApp()
  const router = useRouter()
  const touch = useIsTouch()
  const [items, setItems] = useState(initialItems)
  const [draft, setDraft] = useState<Filters>(EMPTY)
  const [filters, setFilters] = useState<Filters>(EMPTY)
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState<string[]>([])

  const pending = items.filter((i) => i.status === 'pending')
  const needle = normalizeText(filters.keyword.trim())
  const [from, to] = filters.range ? filters.range.split(' - ').map(dateNum) : []
  const matched = pending.filter(
    (i) =>
      (!needle || normalizeText(`${i.code} ${i.title} ${i.company} ${i.sender}`).includes(needle)) &&
      (!filters.field || i.field === filters.field) &&
      (!filters.agency || i.agency === filters.agency) &&
      (!from || (dateNum(i.sentDate) >= from && dateNum(i.sentDate) <= to)),
  )
  // Tiếp nhận hết dòng của trang cuối thì lùi về trang còn dữ liệu.
  const current = Math.min(page, Math.max(1, Math.ceil(matched.length / PAGE_SIZE)))
  const start = (current - 1) * PAGE_SIZE
  const shown = matched.slice(start, start + PAGE_SIZE)
  // Ô chọn tất cả chỉ tính các dòng trang đang xem; mục chọn ở trang khác giữ nguyên (preserveSelectedRowKeys).
  const allShownSelected = shown.length > 0 && shown.every((i) => selected.includes(i.code))
  const toggleShown = (on: boolean) => {
    const codes = shown.map((i) => i.code)
    setSelected((prev) => (on ? [...new Set([...prev, ...codes])] : prev.filter((c) => !codes.includes(c))))
  }

  const setStatus = (codes: string[], status: AdminFeedbackStatus) => {
    setItems((list) => list.map((i) => (codes.includes(i.code) ? { ...i, status } : i)))
    setSelected((list) => list.filter((code) => !codes.includes(code)))
    message.success(`${status === 'received' ? 'Đã tiếp nhận' : 'Đã từ chối tiếp nhận'} ${codes.length} phản ánh`)
  }

  const apply = (next: Filters) => {
    setDraft(next)
    setFilters(next)
    setPage(1)
    setSelected([])
  }

  const count = (status: AdminFeedbackStatus) => items.filter((i) => i.status === status).length
  const stats = [
    { label: 'Phản ánh', value: ADMIN_TOTALS.all, tone: 'all' },
    { label: 'Chờ tiếp nhận', value: pending.length, tone: 'pending' },
    { label: 'Đã tiếp nhận', value: ADMIN_TOTALS.received + count('received'), tone: 'received' },
    { label: 'Đang xử lý', value: ADMIN_TOTALS.processing, tone: 'processing' },
    { label: 'Đã xử lý', value: ADMIN_TOTALS.done, tone: 'done' },
    { label: 'Từ chối tiếp nhận', value: ADMIN_TOTALS.rejected + count('rejected'), tone: 'rejected' },
  ]

  const deadline = (item: AdminFeedback) => (
    <span className={dateNum(item.deadline) < dateNum(DEMO_TODAY) ? 'fbq-overdue' : undefined}>{item.deadline}</span>
  )
  const pill = (status: AdminFeedbackStatus) => (
    <span className={`fb-pill is-${status}`}>{ADMIN_STATUS_LABELS[status]}</span>
  )
  const actions = (item: AdminFeedback) => (
    <span className="fbq-actions">
      <AppButton
        variant="primary-outline"
        leadingIcon={<EyeOutlined />}
        aria-label={`Xem ${item.code}`}
        onClick={() => router.push(hrefOf(item.code))}
      />
      <AppButton
        variant="success-outline"
        leadingIcon={<CheckOutlined />}
        aria-label={`Tiếp nhận ${item.code}`}
        onClick={() => setStatus([item.code], 'received')}
      />
      <AppButton
        variant="danger-outline"
        leadingIcon={<CloseOutlined />}
        aria-label={`Từ chối ${item.code}`}
        onClick={() => setStatus([item.code], 'rejected')}
      />
    </span>
  )

  const columns: TableColumnsType<AdminFeedback> = [
    { title: 'Mã phản ánh', key: 'code', width: 136, render: (_, i) => <Link href={hrefOf(i.code)} className="fbq-code">{i.code}</Link> },
    {
      title: 'Tiêu đề / Người gửi',
      key: 'title',
      render: (_, i) => (
        <div className="fbq-title">
          <strong>{i.title}</strong>
          <span>{i.company}</span>
        </div>
      ),
    },
    { title: 'Lĩnh vực', dataIndex: 'field', width: 156 },
    { title: 'Ngày gửi', dataIndex: 'sentDate', width: 104 },
    { title: 'Hạn tiếp nhận', key: 'deadline', width: 116, render: (_, i) => deadline(i) },
    { title: 'Trạng thái', key: 'status', width: 150, render: (_, i) => pill(i.status) },
    { title: 'Thao tác', key: 'actions', width: 154, render: (_, i) => actions(i) },
  ]

  return (
    <div className="container fbq-body">
      <h2 className="fbq-heading">Thống kê Phản ánh, kiến nghị</h2>
      <dl className="fbq-stats">
        {stats.map((s) => (
          <div key={s.label} className={`is-${s.tone}`}>
            <dd>{s.value.toLocaleString('vi-VN')}</dd>
            <dt>{s.label}</dt>
          </div>
        ))}
      </dl>

      <h2 className="fbq-heading">Tìm kiếm</h2>
      <form
        className="fbq-search"
        role="search"
        onSubmit={(e) => {
          e.preventDefault()
          apply(draft)
        }}
      >
        <AppSearch
          aria-label="Từ khoá"
          placeholder="Mã, tiêu đề, tên người gửi"
          value={draft.keyword}
          onChange={(keyword) => setDraft((d) => ({ ...d, keyword }))}
          onSearch={(keyword) => apply({ ...draft, keyword })}
        />
        <AppSelect<string>
          aria-label="Lĩnh vực"
          placeholder="Lĩnh vực"
          allowClear
          options={options(FEEDBACK_FIELDS)}
          value={draft.field}
          onChange={(v) => setDraft((d) => ({ ...d, field: (v as string | null) ?? null }))}
        />
        <AppSelect<string>
          aria-label="Cơ quan tiếp nhận"
          placeholder="Cơ quan tiếp nhận"
          allowClear
          popupMatchSelectWidth={false}
          options={options(FEEDBACK_AGENCIES)}
          value={draft.agency}
          onChange={(v) => setDraft((d) => ({ ...d, agency: (v as string | null) ?? null }))}
        />
        <AppInputDate
          type="daterangepicker"
          placeholder={['Từ ngày', 'Đến ngày']}
          value={draft.range}
          onChange={(range) => setDraft((d) => ({ ...d, range }))}
        />
        <AppButton type="submit" leadingIcon={<SearchOutlined />} label="Tìm kiếm" />
        <AppButton variant="primary-outline" leadingIcon={<ReloadOutlined />} label="Đặt lại" onClick={() => apply(EMPTY)} />
      </form>

      <div className="fbq-export">
        <AppButton variant="primary-outline" leadingIcon={<PrinterOutlined />} label="In danh sách" onClick={() => window.print()} />
        <AppButton
          variant="primary-outline"
          leadingIcon={<FileExcelOutlined />}
          label="Kết xuất Excel"
          onClick={() =>
            downloadCsv('phan-anh-cho-tiep-nhan.csv', [
              ['Mã phản ánh', 'Tiêu đề', 'Người gửi', 'Lĩnh vực', 'Ngày gửi', 'Hạn tiếp nhận'],
              ...matched.map((i) => [i.code, i.title, i.company, i.field, i.sentDate, i.deadline]),
            ])
          }
        />
      </div>

      <SectionCard title="Danh sách phản ánh, kiến nghị" className="fbq-card">
        {selected.length > 0 && (
          <div className="fbq-bulk">
            <strong>Đã chọn {selected.length} phản ánh</strong>
            <AppButton variant="success-outline" leadingIcon={<CheckOutlined />} label="Tiếp nhận" onClick={() => setStatus(selected, 'received')} />
            <AppButton variant="danger-outline" leadingIcon={<CloseOutlined />} label="Từ chối tiếp nhận" onClick={() => setStatus(selected, 'rejected')} />
          </div>
        )}

        <div className="fbq-table">
          <Table<AdminFeedback>
            rowKey="code"
            columns={columns}
            dataSource={shown}
            pagination={false}
            tableLayout="fixed"
            // Cảm ứng: tắt hiệu ứng rê chuột, iOS nuốt lần chạm đầu (docs/mobile-app.md).
            rowHoverable={!touch}
            rowSelection={{
              columnWidth: 52,
              selectedRowKeys: selected,
              preserveSelectedRowKeys: true,
              onChange: (keys) => setSelected(keys as string[]),
              // Yêu cầu 15/12: ô chọn tất cả để trắng khi mới chọn một phần, chỉ tích khi chọn đủ cả trang.
              // Tự vẽ vì antd luôn tính lại indeterminate (getTitleCheckboxProps không ghi đè được).
              columnTitle: (
                <Checkbox
                  aria-label="Chọn tất cả phản ánh trang này"
                  disabled={shown.length === 0}
                  checked={allShownSelected}
                  onChange={(e) => toggleShown(e.target.checked)}
                />
              ),
            }}
            locale={{ emptyText: 'Không có phản ánh chờ tiếp nhận' }}
          />
        </div>

        <ul className="fbq-cards">
          {shown.map((i) => (
            <li key={i.code}>
              <div className="fbq-card-head">
                <label>
                  <input
                    type="checkbox"
                    checked={selected.includes(i.code)}
                    onChange={(e) => setSelected((s) => (e.target.checked ? [...s, i.code] : s.filter((c) => c !== i.code)))}
                  />
                  <span className="fbq-code">{i.code}</span>
                </label>
                {pill(i.status)}
              </div>
              <Link href={hrefOf(i.code)} className="fbq-title">
                <strong>{i.title}</strong>
                <span>{i.company}</span>
              </Link>
              <p>
                {i.field} · Gửi {i.sentDate} · Hạn {deadline(i)}
              </p>
              {actions(i)}
            </li>
          ))}
          {!shown.length && <li>Không có phản ánh chờ tiếp nhận</li>}
        </ul>

        <div className="fbq-foot">
          <span>
            Hiển thị {matched.length ? start + 1 : 0}–{start + shown.length} trong {matched.length} phản ánh chờ tiếp nhận
          </span>
          {matched.length > PAGE_SIZE && (
            <AppPagination total={matched.length} pageIndex={current} pageSize={PAGE_SIZE} showTotal={false} showJump={false} onChange={(p) => setPage(p)} />
          )}
        </div>
      </SectionCard>
    </div>
  )
}
