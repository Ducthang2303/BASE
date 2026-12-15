'use client'

/**
 * Màn "Danh sách doanh nghiệp tham dự" (route /quan-ly-su-kien/doanh-nghiep, Figma menu con "DN tham dự"):
 * doanh nghiệp gộp qua mọi sự kiện, số lần đăng ký / tham dự, tỷ lệ, lần tham dự gần nhất.
 * - Máy tính: 5 ô thống kê, khối Tìm kiếm, bảng; nút 👁 mở "Lịch sử tham dự sự kiện".
 * - Điện thoại: 3 ô thống kê, ô tìm + lọc, thẻ doanh nghiệp (⋮ mở lịch sử), nút Excel / email cạnh số lượng.
 * ponytail: dữ liệu mẫu (getCompanies); "Gửi email thông báo" chưa có API nên chỉ báo.
 */

import { useMemo, useState } from 'react'
import { getCompanies, hasAttended } from '@/core/services/event-catalog'
import { FORMAT_LABEL } from '@/core/services/events'
import type { CompanyAttendance, EventCompany } from '@/core/types/event'
import { normalizeText } from '@/core/utils/helpers/slugify'
import { AppButton } from '@/shared/components/ui/AppButton'
import { AppInput } from '@/shared/components/ui/AppInput'
import { AppInputDate } from '@/shared/components/ui/AppInputDate'
import { AppPagination } from '@/shared/components/ui/AppPagination'
import { AppSelect } from '@/shared/components/ui/AppSelect'
import { SectionCard } from '@/shared/components/ui/SectionCard'
import { App, Table, type TableColumnsType } from '@/shared/components/ui/antd'
import { useIsTouch } from '@/shared/hooks/useIsTouch'
import { EVENTS_PATH, EventShell } from '@/features/su-kien/EventShell'
import { EventPanel } from '@/features/su-kien/EventDialog'
import { downloadCsv, evPagerItem, EvTag } from '@/features/su-kien/parts'
import { SvgIcon } from '@/shared/components/ui/SvgIcon'

const PAGE_SIZE = 8

/** Số liệu một doanh nghiệp; lần gần nhất = mục đầu của history (dữ liệu xếp mới nhất trước). */
function statsOf(c: EventCompany) {
  const attended = c.history.filter((h) => hasAttended(h.status))
  const ratio = c.history.length ? (attended.length / c.history.length) * 100 : 0
  return { registered: c.history.length, attended: attended.length, ratio, last: attended[0] }
}

const pct = (n: number) => (n === 100 ? '100%' : `${n.toFixed(1).replace('.', ',')}%`)
/** Tỷ lệ tô màu theo ngưỡng Figma: ≥ 75% xanh, ≥ 50% vàng, còn lại đỏ. */
const ratioTag = (n: number) => <EvTag tone={n >= 75 ? 'success' : n >= 50 ? 'warning' : 'danger'} label={pct(n)} dot={false} />

const STATUS_LABEL: Record<CompanyAttendance['status'], { label: string; tone: 'success' | 'danger' | 'primary' }> = {
  checkin: { label: 'Đã check-in', tone: 'success' },
  attended: { label: 'Đã tham dự', tone: 'success' },
  absent: { label: 'Không tham dự', tone: 'danger' },
  registered: { label: 'Đã đăng ký', tone: 'primary' },
}

const dateNum = (s: string) => Number(s.split('/').reverse().join(''))

type Filters = { keyword: string; event: string | null; status: string | null; province: string | null; range: string }
const EMPTY: Filters = { keyword: '', event: null, status: null, province: null, range: '' }

export function CompanyList() {
  const { message } = App.useApp()
  const touch = useIsTouch()
  const [companies] = useState(getCompanies)
  const [draft, setDraft] = useState<Filters>(EMPTY)
  const [filters, setFilters] = useState<Filters>(EMPTY)
  const [page, setPage] = useState(1)
  const [showFilters, setShowFilters] = useState(false)
  const [viewing, setViewing] = useState<EventCompany | null>(null)

  const events = [...new Set(companies.flatMap((c) => c.history.map((h) => h.event)))]
  const provinces = [...new Set(companies.map((c) => c.province))]
  const totals = useMemo(() => {
    const all = companies.map(statsOf)
    const regs = all.reduce((n, s) => n + s.registered, 0)
    const checkins = companies.flatMap((c) => c.history).filter((h) => h.status === 'checkin').length
    const attendedDn = all.filter((s) => s.attended > 0).length
    return { dn: companies.length, attendedDn, regs, checkins, loyal: all.filter((s) => s.attended >= 3).length }
  }, [companies])

  const filtered = useMemo(() => {
    const kw = normalizeText(filters.keyword.trim())
    const [from, to] = filters.range ? filters.range.split(' - ').map(dateNum) : []
    return companies.filter((c) => {
      const s = statsOf(c)
      return (
        (!kw || normalizeText(`${c.name} ${c.taxCode}`).includes(kw)) &&
        (!filters.event || c.history.some((h) => h.event === filters.event)) &&
        (!filters.status || (filters.status === 'attended') === s.attended > 0) &&
        (!filters.province || c.province === filters.province) &&
        (!from || c.history.some((h) => dateNum(h.date) >= from && dateNum(h.date) <= to))
      )
    })
  }, [companies, filters])
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const setField = <K extends keyof Filters>(k: K, v: Filters[K]) => setDraft((d) => ({ ...d, [k]: v }))
  const reset = () => {
    setDraft(EMPTY)
    setFilters(EMPTY)
    setPage(1)
  }

  const exportList = () =>
    downloadCsv('doanh-nghiep-tham-du.csv', [
      ['Doanh nghiệp', 'MST', 'Tỉnh/TP', 'Ngành nghề', 'Đã đăng ký', 'Đã tham dự', 'Tỷ lệ', 'Tham dự gần nhất'],
      ...filtered.map((c) => {
        const s = statsOf(c)
        return [c.name, c.taxCode, c.province, c.industry, s.registered, s.attended, pct(s.ratio), s.last?.date ?? '']
      }),
    ])
  const sendMail = () => message.info('Gửi email thông báo cho doanh nghiệp sẽ có khi có API')

  const columns: TableColumnsType<EventCompany> = [
    // Độ rộng cột theo Figma "Bảng · Doanh nghiệp tham dự" (STT 52, Ngành nghề 130, Tỷ lệ 80, Thao tác 120).
    { title: 'STT', key: 'no', width: 52, align: 'center', render: (_, __, i) => (page - 1) * PAGE_SIZE + i + 1 },
    {
      title: 'Doanh nghiệp',
      key: 'name',
      render: (_, c) => (
        <div className="ev-cell-title">
          <button type="button" className="ev-link-btn" onClick={() => setViewing(c)}>
            {c.name}
          </button>
          <span>MST: {c.taxCode}</span>
        </div>
      ),
    },
    { title: 'Tỉnh/TP', dataIndex: 'province', key: 'province', width: 120 },
    { title: 'Ngành nghề', dataIndex: 'industry', key: 'industry', width: 130 },
    { title: 'Đã đăng ký', key: 'reg', width: 90, align: 'center', render: (_, c) => statsOf(c).registered },
    { title: 'Đã tham dự', key: 'att', width: 90, align: 'center', render: (_, c) => statsOf(c).attended },
    { title: 'Tỷ lệ', key: 'ratio', width: 80, align: 'center', render: (_, c) => ratioTag(statsOf(c).ratio) },
    {
      title: 'Tham dự gần nhất',
      key: 'last',
      width: 200,
      render: (_, c) => {
        const last = statsOf(c).last
        return last ? (
          <div className="ev-cell-title">
            <strong>{last.date}</strong>
            <span>{last.event}</span>
          </div>
        ) : (
          <span className="ev-muted">—</span>
        )
      },
    },
    {
      title: 'Thao tác',
      key: 'actions',
      width: 120,
      align: 'center',
      render: (_, c) => (
        <AppButton
          size="sm"
          variant="secondary-outline"
          className="ev-icon-btn"
          aria-label="Lịch sử tham dự"
          title="Lịch sử tham dự"
          leadingIcon={<SvgIcon name="eye" />}
          onClick={() => setViewing(c)}
        />
      ),
    },
  ]

  const v = viewing && statsOf(viewing)

  return (
    <EventShell
      title="Danh sách doanh nghiệp tham dự"
      subnav
      crumbs={[{ name: 'Quản lý sự kiện', href: EVENTS_PATH }, { name: 'Danh sách doanh nghiệp tham dự' }]}
      actions={
        <>
          {/* Icon SVG từ Figma (nét 2px) thay icon antd nét mảnh, xem SvgIcon. */}
          <AppButton className="ev-desktop-only" variant="primary-outline" leadingIcon={<SvgIcon name="print" />} label="In danh sách" onClick={() => window.print()} />
          <AppButton className="ev-desktop-only" variant="primary-outline" leadingIcon={<SvgIcon name="xls" />} label="Kết xuất Excel" onClick={exportList} />
          <AppButton className="ev-desktop-only" variant="primary-outline" leadingIcon={<SvgIcon name="mail" />} label="Gửi email thông báo" onClick={sendMail} />
        </>
      }
    >
      {/* Điện thoại giữ 3 ô đầu như Figma mobile (DN đăng ký, DN tham dự, Lượt check-in). */}
      <div className="ev-mini-stats is-5">
        <div>
          <strong>{totals.dn.toLocaleString('vi')}</strong>
          {/* Nhãn ngắn "DN ..." trên điện thoại (Figma mobile), ô hẹp không đủ chỗ nhãn dài. */}
          <span className="ev-desktop-only">Doanh nghiệp đăng ký</span>
          <span className="ev-mobile-only">DN đăng ký</span>
        </div>
        <div className="is-success">
          <strong>{totals.attendedDn.toLocaleString('vi')}</strong>
          <span className="ev-desktop-only">Doanh nghiệp đã tham dự</span>
          <span className="ev-mobile-only">DN tham dự</span>
          <small className="ev-desktop-only">{pct((totals.attendedDn / Math.max(totals.dn, 1)) * 100)}</small>
        </div>
        <div className="is-primary ev-desktop-only">
          <strong>{totals.regs.toLocaleString('vi')}</strong>
          <span>Lượt đăng ký</span>
        </div>
        <div className="is-success">
          <strong>{totals.checkins.toLocaleString('vi')}</strong>
          <span>Lượt check-in</span>
        </div>
        <div className="is-purple ev-desktop-only">
          <strong>{totals.loyal}</strong>
          <span>DN tham dự ≥ 3 sự kiện</span>
        </div>
      </div>

      <SectionCard title="Tìm kiếm" className="ev-card ev-search-card">
        <form
          className={`ev-search${showFilters ? ' is-open' : ''}`}
          style={{ '--cols': 5 } as React.CSSProperties}
          onSubmit={(e) => {
            e.preventDefault()
            setFilters(draft)
            setPage(1)
          }}
        >
          <AppInput
            clearable
            label="Từ khoá"
            type="search"
            leadingIcon={<SvgIcon name="search" />}
            placeholder="Tên doanh nghiệp, MST, người đại diện…"
            value={draft.keyword}
            onChange={(val) => setField('keyword', val)}
          />
          <AppButton
            className="ev-filter-toggle"
            variant="primary-outline"
            aria-label="Bộ lọc"
            aria-expanded={showFilters}
            leadingIcon={<SvgIcon name="filter" size={20} />}
            onClick={() => setShowFilters((s) => !s)}
          />
          <AppSelect
            label="Sự kiện"
            placeholder="Tất cả sự kiện"
            showSearch
            options={events.map((e) => ({ value: e, label: e }))}
            value={draft.event}
            onChange={(val) => setField('event', val as string | null)}
          />
          <AppSelect
            label="Tình trạng tham dự"
            placeholder="Tất cả"
            options={[
              { value: 'attended', label: 'Đã tham dự' },
              { value: 'none', label: 'Chưa tham dự' },
            ]}
            value={draft.status}
            onChange={(val) => setField('status', val as string | null)}
          />
          <AppSelect
            label="Tỉnh/Thành phố"
            placeholder="Tất cả"
            options={provinces.map((p) => ({ value: p, label: p }))}
            value={draft.province}
            onChange={(val) => setField('province', val as string | null)}
          />
          <AppInputDate label="Thời gian" type="daterangepicker" value={draft.range} onChange={(val) => setField('range', val)} />
          {/* Figma: "Tìm kiếm" đứng trước "Đặt lại". */}
          <div className="ev-search-buttons">
            <AppButton type="submit" leadingIcon={<SvgIcon name="search" />} label="Tìm kiếm" />
            <AppButton variant="primary-outline" leadingIcon={<SvgIcon name="undo" />} label="Đặt lại" onClick={reset} />
          </div>
        </form>
      </SectionCard>

      <div className="ev-count-row ev-mobile-only">
        <span>{filtered.length.toLocaleString('vi')} doanh nghiệp</span>
        <AppButton variant="primary-outline" className="ev-icon-btn" aria-label="Kết xuất Excel" leadingIcon={<SvgIcon name="xls-20" size={20} />} onClick={exportList} />
        <AppButton variant="primary-outline" className="ev-icon-btn" aria-label="Gửi email thông báo" leadingIcon={<SvgIcon name="mail-20" size={20} />} onClick={sendMail} />
      </div>

      <SectionCard title="Danh sách doanh nghiệp tham dự" className="ev-card ev-list-card">
        <div className="ev-table">
          <Table<EventCompany>
            rowKey="id"
            columns={columns}
            dataSource={pageItems}
            pagination={false}
            // Hàng chẵn nền #fafcfe (Figma).
            rowClassName={(_, i) => (i % 2 ? 'is-alt' : '')}
            // Cảm ứng: tắt hiệu ứng rê chuột, iOS nuốt lần chạm đầu nếu hàng đổi khi "hover" (docs/mobile-app.md).
            rowHoverable={!touch}
            locale={{ emptyText: 'Không có doanh nghiệp phù hợp' }}
          />
        </div>

        <ul className="ev-cards">
          {pageItems.map((c) => {
            const s = statsOf(c)
            return (
              <li key={c.id} className="ev-mcard">
                <div className="ev-mcard-head">
                  <strong className="ev-mcard-title">{c.name}</strong>
                  <button type="button" className="ev-mcard-more" aria-label="Lịch sử tham dự" onClick={() => setViewing(c)}>
                    <SvgIcon name="more" size={20} />
                  </button>
                </div>
                <p className="ev-mcard-meta">
                  MST {c.taxCode} · {c.province}
                </p>
                <p className="ev-mcard-kv">
                  <span>Đăng ký / tham dự</span>
                  <strong>
                    {s.registered} / {s.attended} sự kiện
                  </strong>
                </p>
                <div className="ev-mcard-foot">
                  <span>Tham dự gần nhất: {s.last?.date ?? '—'}</span>
                  {ratioTag(s.ratio)}
                </div>
              </li>
            )
          })}
          {!pageItems.length && <li className="ev-empty">Không có doanh nghiệp phù hợp</li>}
        </ul>

        <div className="ev-table-foot">
          <span>
            Hiển thị {filtered.length ? (page - 1) * PAGE_SIZE + 1 : 0}–{Math.min(page * PAGE_SIZE, filtered.length)} / {filtered.length.toLocaleString('vi')} doanh nghiệp
          </span>
          <AppPagination total={filtered.length} pageIndex={page} pageSize={PAGE_SIZE} showTotal={false} showJump={false} itemRender={evPagerItem} onChange={(n) => setPage(n)} />
        </div>
      </SectionCard>

      <EventPanel
        open={!!viewing}
        onClose={() => setViewing(null)}
        icon={<SvgIcon name="history-22" size={22} />}
        title="Lịch sử tham dự sự kiện"
        width={860}
        footer={
          <>
            <AppButton
              variant="primary-outline"
              leadingIcon={<SvgIcon name="xls" />}
              label="Kết xuất Excel"
              onClick={() =>
                viewing &&
                downloadCsv(`lich-su-tham-du-${viewing.taxCode}.csv`, [
                  ['Sự kiện', 'Ngày', 'Hình thức', 'Tình trạng'],
                  ...viewing.history.map((h) => [h.event, h.date, FORMAT_LABEL[h.format], STATUS_LABEL[h.status].label]),
                ])
              }
            />
            <AppButton label="Đóng" onClick={() => setViewing(null)} />
          </>
        }
      >
        {/* Cảm ứng (Figma mobile): khối tóm tắt 2 dòng + danh sách thay cho 3 ô và bảng 5 cột. */}
        {viewing && v && touch && (
          <>
            <div className="ev-hbrief">
              <strong>{viewing.name}</strong>
              <span>
                MST {viewing.taxCode} · Đăng ký {v.registered} / tham dự {v.attended} sự kiện
              </span>
            </div>
            <ul className="ev-hlist">
              {viewing.history.map((h) => (
                <li key={h.event}>
                  <strong>{h.event}</strong>
                  <div>
                    <span>
                      {h.date} · {FORMAT_LABEL[h.format]}
                    </span>
                    <EvTag tone={STATUS_LABEL[h.status].tone} label={STATUS_LABEL[h.status].label} />
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
        {viewing && v && !touch && (
          <>
            <dl className="ev-kv is-boxed ev-kv-row">
              <div>
                <dt>Doanh nghiệp</dt>
                <dd>{viewing.name}</dd>
              </div>
              <div>
                <dt>Mã số thuế</dt>
                <dd>{viewing.taxCode}</dd>
              </div>
              <div>
                <dt>Đã đăng ký / tham dự</dt>
                <dd>
                  {v.registered} / {v.attended} sự kiện
                </dd>
              </div>
            </dl>
            <table className="ev-agenda ev-history-table">
              <thead>
                <tr>
                  <th>STT</th>
                  <th>Sự kiện</th>
                  <th>Ngày</th>
                  <th>Hình thức</th>
                  <th>Tình trạng</th>
                </tr>
              </thead>
              <tbody>
                {viewing.history.map((h, i) => (
                  <tr key={h.event} className={i % 2 ? 'is-alt' : undefined}>
                    <td>{i + 1}</td>
                    <td>
                      <strong>{h.event}</strong>
                    </td>
                    <td>{h.date}</td>
                    <td>{FORMAT_LABEL[h.format]}</td>
                    <td>
                      <EvTag tone={STATUS_LABEL[h.status].tone} label={`${STATUS_LABEL[h.status].label}${h.checkinAt ? ` ${h.checkinAt}` : ''}`} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
      </EventPanel>
    </EventShell>
  )
}
