'use client'

/**
 * Bộ chọn ngày kiểu app điện thoại: bảng trượt từ đáy lên, các cột (Ngày / Tháng / Năm, thêm Giờ / Phút
 * khi có giờ) cuộn bằng ngón tay, dòng giữa là giá trị đang chọn. Bấm "Xong" mới ghi giá trị.
 * Chỉ AppInputDate dùng, trên màn cảm ứng (lịch nổi của antd bật bàn phím che lịch, ô ngày gốc của
 * iOS lại hiện lịch nổi chứ không phải bánh xe).
 *
 * Cột cuộn bằng CSS scroll-snap (mượt, có quán tính như cuộn gốc), không cần thư viện.
 * Không có `disabledDate` (bánh xe không làm mờ được từng ngày); cần giới hạn thì validate ở form.
 */
import { useLayoutEffect, useRef, useState } from 'react'
import { Drawer } from 'antd'
import dayjs, { type Dayjs } from 'dayjs'
import { AppButton } from '@/shared/components/ui/AppButton'

/** Chiều cao một dòng của bánh xe, khớp `.app-wheel-item` trong globals.css. */
const ITEM_HEIGHT = 40
/** Khoảng năm cho cột Năm: đủ cho ngày sinh người cao tuổi và hạn xa trong tương lai. */
const YEAR_FROM = 1920
const YEAR_TO = dayjs().year() + 30

export type WheelColumns = 'date' | 'datetime' | 'month' | 'year'

type Option = { value: number; label: string }

const range = (from: number, to: number, pad = 2): Option[] =>
  Array.from({ length: to - from + 1 }, (_, i) => ({ value: from + i, label: String(from + i).padStart(pad, '0') }))

type Props = {
  open: boolean
  title: React.ReactNode
  columns: WheelColumns
  /** Giá trị hiện tại; null → mở ở hôm nay. */
  value: Dayjs | null
  onConfirm: (value: Dayjs) => void
  /** Có truyền thì hiện nút "Xoá" để bỏ giá trị. */
  onClear?: () => void
  onClose: () => void
}

export function WheelDatePicker({ open, title, columns, value, onConfirm, onClear, onClose }: Props) {
  return (
    <Drawer
      open={open}
      onClose={onClose}
      placement="bottom"
      size="auto"
      title={title}
      destroyOnHidden
      extra={
        onClear && (
          <AppButton
            variant="secondary-text"
            label="Xoá"
            onClick={() => {
              onClear()
              onClose()
            }}
          />
        )
      }
      // Bo góc trên + chừa thanh home của iPhone; style inline vì không override class .ant-*.
      styles={{
        wrapper: { borderRadius: '16px 16px 0 0', overflow: 'hidden' },
        body: { padding: '8px 16px calc(16px + env(safe-area-inset-bottom))' },
      }}
    >
      {/* Mount mỗi lần mở: giá trị nháp khởi tạo lại từ value. */}
      {open && <Body columns={columns} initial={value ?? dayjs()} onConfirm={onConfirm} onClose={onClose} />}
    </Drawer>
  )
}

function Body({
  columns,
  initial,
  onConfirm,
  onClose,
}: {
  columns: WheelColumns
  initial: Dayjs
  onConfirm: (value: Dayjs) => void
  onClose: () => void
}) {
  const [draft, setDraft] = useState(initial)
  // Đổi tháng/năm: ngày vượt quá số ngày của tháng mới thì kéo về ngày cuối (31/01 → 28/02).
  const set = (unit: 'date' | 'month' | 'year' | 'hour' | 'minute', n: number) =>
    setDraft((d) => {
      if (unit === 'date' || unit === 'hour' || unit === 'minute') return d.set(unit, n)
      const base = d.date(1).set(unit, n)
      return base.date(Math.min(d.date(), base.daysInMonth()))
    })

  const showDay = columns === 'date' || columns === 'datetime'
  const showMonth = columns !== 'year'

  return (
    <>
      <div className="app-wheel">
        {/* Dải đánh dấu dòng đang chọn, nằm dưới các cột. */}
        <div className="app-wheel-band" aria-hidden />
        {showDay && (
          <WheelColumn label="Ngày" options={range(1, draft.daysInMonth())} value={draft.date()} onChange={(n) => set('date', n)} />
        )}
        {showMonth && (
          <WheelColumn
            label="Tháng"
            options={range(1, 12).map((o) => ({ value: o.value - 1, label: `Tháng ${o.value}` }))}
            value={draft.month()}
            onChange={(n) => set('month', n)}
          />
        )}
        <WheelColumn label="Năm" options={range(YEAR_FROM, YEAR_TO, 4)} value={draft.year()} onChange={(n) => set('year', n)} />
        {columns === 'datetime' && (
          <>
            <WheelColumn label="Giờ" options={range(0, 23)} value={draft.hour()} onChange={(n) => set('hour', n)} />
            <WheelColumn label="Phút" options={range(0, 59)} value={draft.minute()} onChange={(n) => set('minute', n)} />
          </>
        )}
      </div>
      <AppButton
        block
        size="lg"
        label="Xong"
        style={{ marginTop: 12 }}
        onClick={() => {
          onConfirm(draft)
          onClose()
        }}
      />
    </>
  )
}

/**
 * Một cột bánh xe: danh sách cuộn dọc, snap từng dòng; dừng cuộn thì báo giá trị ở dòng giữa.
 * Bấm vào một dòng thì cuộn tới dòng đó.
 */
function WheelColumn({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: Option[]
  value: number
  onChange: (value: number) => void
}) {
  const ref = useRef<HTMLDivElement>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const index = Math.max(0, options.findIndex((o) => o.value === value))

  // Đặt vị trí cuộn theo giá trị (lúc mở, hoặc khi cột Ngày bị kéo về ngày cuối tháng).
  // useLayoutEffect: đặt trước khi vẽ để không thấy cột nhảy từ đầu danh sách.
  useLayoutEffect(() => {
    const el = ref.current
    if (el && Math.round(el.scrollTop / ITEM_HEIGHT) !== index) el.scrollTop = index * ITEM_HEIGHT
  }, [index])

  return (
    <div
      ref={ref}
      className="app-wheel-column"
      role="listbox"
      aria-label={label}
      onScroll={() => {
        // Safari chưa có sự kiện scrollend ổn định → đợi cuộn dừng 80ms rồi mới đọc dòng giữa.
        clearTimeout(timer.current)
        timer.current = setTimeout(() => {
          const el = ref.current
          if (!el) return
          const i = Math.min(options.length - 1, Math.max(0, Math.round(el.scrollTop / ITEM_HEIGHT)))
          if (options[i].value !== value) onChange(options[i].value)
        }, 80)
      }}
    >
      {options.map((o, i) => (
        <div
          key={o.value}
          role="option"
          aria-selected={i === index}
          className={i === index ? 'app-wheel-item is-selected' : 'app-wheel-item'}
          onClick={() => ref.current?.scrollTo({ top: i * ITEM_HEIGHT, behavior: 'smooth' })}
        >
          {o.label}
        </div>
      ))}
    </div>
  )
}
