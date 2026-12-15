'use client'

/**
 * Bảng Chương trình hỗ trợ DNNVV (ảnh "Chương trình hỗ trợ DNNVV" web + "- Mobile").
 * - Máy tính: 2 cột khung viền (Trung ương | Địa phương), mỗi cột "Xem tất cả →" + 2 nhóm
 *   (Hỗ trợ chung: icon tài liệu, Hỗ trợ trọng tâm: icon mục tiêu), mỗi dòng chấm xanh + tên (+ thời gian) + ›.
 * - Điện thoại (≤ 860px): ô tìm "Tên chương trình, lĩnh vực hỗ trợ..." + nút đỏ "Tìm kiếm" ở đầu, 2 cột xếp dọc
 *   (bỏ khung ngoài, kẻ ngang ngăn giữa), đầu nhóm có ô icon trắng và › bên phải.
 * Tìm kiếm áp dụng khi bấm "Tìm kiếm"/Enter, lọc theo tên chương trình (không dấu).
 * ponytail: chưa có trang danh sách đầy đủ / chi tiết chương trình nên "Xem tất cả" và các dòng chưa có link.
 */

import { useMemo, useState } from 'react'
import { AimOutlined, ArrowRightOutlined, FileTextOutlined, RightOutlined, SearchOutlined } from '@ant-design/icons'
import { Button, Input } from 'antd'
import { normalizeText } from '@/core/utils/helpers/slugify'
import type { ProgramColumn, ProgramKind } from '@/core/services/support-programs'

const GROUP_ICONS: Record<ProgramKind, React.ReactNode> = {
  chung: <FileTextOutlined />,
  'trong-tam': <AimOutlined />,
}

export function ProgramBoard({ columns }: { columns: ProgramColumn[] }) {
  const [draft, setDraft] = useState('')
  const [query, setQuery] = useState('')

  const shown = useMemo(() => {
    const q = normalizeText(query.trim())
    if (!q) return columns
    return columns.map((col) => ({
      ...col,
      groups: col.groups.map((g) => ({ ...g, items: g.items.filter((p) => normalizeText(p.title).includes(q)) })),
    }))
  }, [columns, query])

  return (
    <div className="container ct-body">
      <form
        className="ct-search"
        role="search"
        onSubmit={(e) => {
          e.preventDefault()
          setQuery(draft)
        }}
      >
        <Input
          value={draft}
          onChange={(e) => {
            setDraft(e.target.value)
            // Xoá hết chữ thì hiện lại toàn bộ, không cần bấm lại "Tìm kiếm".
            if (!e.target.value) setQuery('')
          }}
          placeholder="Tên chương trình, lĩnh vực hỗ trợ..."
          aria-label="Tìm chương trình hỗ trợ"
          allowClear
        />
        <Button htmlType="submit" type="primary" icon={<SearchOutlined />}>
          Tìm kiếm
        </Button>
      </form>

      <div className="ct-cols">
        {shown.map((col) => (
          <section key={col.level} className="ct-col" aria-labelledby={`ct-${col.level}`}>
            <div className="ct-col-head">
              <h2 id={`ct-${col.level}`} className="ct-col-title">
                {col.title}
              </h2>
              <span className="ct-more">
                Xem tất cả <ArrowRightOutlined />
              </span>
            </div>
            {col.groups.map((g) => (
              <div key={g.kind} className="ct-group">
                <div className="ct-group-head">
                  <span className="ct-group-icon" aria-hidden="true">
                    {GROUP_ICONS[g.kind]}
                  </span>
                  <h3 className="ct-group-title">{g.title}</h3>
                  <RightOutlined className="ct-group-arrow" aria-hidden="true" />
                </div>
                {g.items.length ? (
                  <ul className="ct-list">
                    {g.items.map((p) => (
                      <li key={p.id} className={`ct-item${p.mobileOnly ? ' ct-m-only' : ''}`}>
                        <span className="ct-item-text">
                          <span className="ct-item-title">{p.title}</span>
                          {p.period && <span className="ct-item-period">{p.period}</span>}
                        </span>
                        <RightOutlined className="ct-item-arrow" aria-hidden="true" />
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="ct-empty">Không có chương trình phù hợp.</p>
                )}
              </div>
            ))}
          </section>
        ))}
      </div>
    </div>
  )
}
