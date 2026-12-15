'use client'

/**
 * Tab "Bài tổng hợp" trong chi tiết sự kiện (Figma "Chi tiết sự kiện – Bài tổng hợp chờ đăng").
 * - Có bài: thông báo trạng thái duyệt, quy trình, bản xem bài như trên Cổng; cột bên chọn thời điểm đăng
 *   → hộp thoại "Đăng bài tổng hợp" → "Đăng bài thành công" (đường dẫn bài + sao chép).
 * - Chưa có bài: lời nhắc + nút soạn (sự kiện đã kết thúc).
 * - Điện thoại: khối Thao tác và nút đăng ở cột bên chuyển xuống thanh dính đáy (Kết xuất báo cáo / Đăng bài).
 * ponytail: đăng bài chỉ đổi state ở màn hình; nối API trong publish().
 */

import { Fragment, useState } from 'react'
import { FileTextOutlined } from '@ant-design/icons'
import type { EventItem } from '@/core/types/event'
import { AppButton } from '@/shared/components/ui/AppButton'
import { SectionCard } from '@/shared/components/ui/SectionCard'
import { App, Checkbox } from '@/shared/components/ui/antd'
import { SvgIcon } from '@/shared/components/ui/SvgIcon'
import { useIsTouch } from '@/shared/hooks/useIsTouch'
import { EVENTS_PATH } from '@/features/su-kien/EventShell'
import { EventDialog } from '@/features/su-kien/EventDialog'
import { PublishTime } from '@/features/su-kien/EventActions'
import { CoverPlaceholder, EvTag, HistoryList } from '@/features/su-kien/parts'

/** Đường dẫn bài trên Cổng (mục Tin tức › Tổng hợp sự kiện). */
const postPath = (slug: string) => `/tin-tuc/tong-hop-su-kien/${slug}`

export function SummaryTab({ event, onPublished }: { event: EventItem; onPublished: () => void }) {
  const { message } = App.useApp()
  const [when, setWhen] = useState<'now' | 'schedule'>('now')
  const [at, setAt] = useState('')
  const [dialog, setDialog] = useState<'confirm' | 'done' | null>(null)
  const touch = useIsTouch()
  // Vị trí hiển thị chỉ chọn trong sheet điện thoại (Figma mobile); máy tính đăng mặc định 2 vị trí đầu.
  // ponytail: chưa gửi đi đâu, nối API đăng bài thì truyền kèm.
  const [places, setPlaces] = useState<string[]>(['event', 'news'])
  const post = event.summaryPost
  const published = event.summary === 'published'
  // Bài còn chờ Kiểm duyệt nội dung: chưa được đăng, ẩn khối "Đăng bài" (dữ liệu mẫu có bài ở trạng thái này).
  const waiting = event.summary === 'pending' || event.summary === 'draft'

  if (!post) {
    return (
      <div className="ev-empty-box">
        {/* Trạng thái rỗng không có trong Figma: giữ icon antd 32px (phóng icon 18px nét 2 lên 32 sẽ quá dày). */}
        <FileTextOutlined />
        <p>
          {event.status === 'finished'
            ? 'Sự kiện đã kết thúc, chưa có bài tổng hợp. Soạn bài để tổng kết kết quả và đăng lên Cổng.'
            : 'Bài tổng hợp được soạn sau khi sự kiện kết thúc.'}
        </p>
        {event.status === 'finished' && (
          <AppButton leadingIcon={<SvgIcon name="edit" />} label="Soạn bài tổng hợp" href={`${EVENTS_PATH}/${event.id}/tong-hop`} />
        )}
      </div>
    )
  }

  const url = postPath(post.slug)
  const canPublish = !published && !waiting
  const openPublish = () => {
    // Máy tính kiểm giờ hẹn trước khi mở hộp xác nhận; sheet điện thoại chọn giờ ngay trong sheet nên kiểm lúc xác nhận.
    if (!touch && when === 'schedule' && !at) return message.warning('Chọn thời điểm hẹn giờ đăng')
    setDialog('confirm')
  }
  const exportReport = () => message.info('Báo cáo sự kiện sẽ kết xuất khi có API')
  const copy = async () => {
    await navigator.clipboard.writeText(`${window.location.origin}${url}`)
    message.success('Đã sao chép đường dẫn')
  }

  return (
    <div className="ev-layout">
      <div className="ev-main">
        {waiting ? (
          <div className="ev-alert is-warning">
            <SvgIcon name="clock-18" size={18} />
            <div>
              <strong>Bài tổng hợp đang chờ Kiểm duyệt nội dung phê duyệt</strong>
              <span>Gửi duyệt {event.review?.at} · {event.review?.by}</span>
            </div>
          </div>
        ) : (
          <div className={`ev-alert${published ? ' is-success' : ''}`}>
            <SvgIcon name="check-18" size={18} />
            <div>
              <strong>{published ? 'Bài tổng hợp đã đăng trên Cổng' : 'Bài tổng hợp đã được phê duyệt · chờ đăng'}</strong>
              <span>
                {post.approvedAt} · {post.approvedBy}: Nội dung đầy đủ, đã ẩn thông tin cá nhân. Đồng ý đăng.
              </span>
            </div>
          </div>
        )}
        <div className="ev-process">
          <span className="ev-muted">Quy trình bài:</span>
          {/* Figma: mũi tên › 14px giữa các bước. */}
          {['Soạn bài', 'Gửi duyệt', 'Phê duyệt'].map((s) => (
            <Fragment key={s}>
              <EvTag tone={waiting && s === 'Phê duyệt' ? 'warning' : 'success'} label={s} />
              <SvgIcon name="chevron-right-14" size={14} />
            </Fragment>
          ))}
          <EvTag tone={published ? 'success' : waiting ? 'muted' : 'primary'} label="Đăng bài" />
        </div>
        <p className="ev-preview-note">
          <SvgIcon name="eye" /> Xem trước bài tổng hợp như hiển thị trên Cổng
        </p>

        <article className="ev-article">
          <div className="ev-article-tags">
            <EvTag tone="danger" label="Tổng hợp sự kiện" dot={false} />
            <EvTag tone="muted" label={`${event.field}`} dot={false} />
          </div>
          <h2>{post.title}</h2>
          {/* Figma: mỗi mục có icon 14px; mục lượt xem để "—" vì bài chưa đăng / chưa có số liệu. */}
          <p className="ev-article-meta">
            <span>
              <SvgIcon name="calendar-14" size={14} />
              {published ? 'Đã đăng' : 'Chưa đăng'}
            </span>
            <span>
              <SvgIcon name="user-14" size={14} />
              Biên tập: {post.author}
            </span>
            <span>
              <SvgIcon name="eye-14" size={14} />—
            </span>
          </p>
          <p className="ev-article-lead">{post.lead}</p>
          <CoverPlaceholder label="Ảnh đại diện bài tổng hợp" className="ev-article-cover" />
          {post.sections.map((sec) => (
            <section key={sec.heading}>
              <h3>{sec.heading}</h3>
              {sec.paragraphs?.map((p) => <p key={p}>{p}</p>)}
              {sec.bullets && (
                <ul>
                  {sec.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
          <section>
            <h3>3. Hình ảnh sự kiện</h3>
            <div className="ev-gallery">
              {[1, 2, 3, 4].map((i) => (
                <CoverPlaceholder key={i} className={`ev-gallery-item is-${i}`} />
              ))}
            </div>
          </section>
          <section>
            <h3>4. Tài liệu</h3>
            <DocList docs={post.documents} />
          </section>
        </article>
      </div>

      <aside className="ev-aside">
        {canPublish && (
          <SectionCard title="Đăng bài tổng hợp" className="ev-card">
            <PublishTime when={when} onWhen={setWhen} at={at} onAt={setAt} label="Thời điểm đăng" />
            {/* Điện thoại: nút Đăng bài nằm ở thanh đáy (Figma mobile), không lặp trong khối. */}
            <div className="ev-desktop-only">
              <AppButton variant="success" block leadingIcon={<SvgIcon name="globe" />} label="Đăng bài" onClick={openPublish} />
            </div>
          </SectionCard>
        )}
        <SectionCard title="Thao tác" className="ev-card ev-desktop-only">
          <AppButton variant="primary-outline" block leadingIcon={<SvgIcon name="xls" />} label="Kết xuất báo cáo sự kiện" onClick={exportReport} />
        </SectionCard>
        <SectionCard title="Lịch sử xử lý" className="ev-card">
          <HistoryList items={event.history} />
        </SectionCard>
      </aside>

      {/* Điện thoại: thanh đáy thay tab đáy (Figma mobile) với Kết xuất báo cáo + Đăng bài, nút cao 48. */}
      <div className="ev-bottom-bar ev-mobile-only">
        <div className="ev-bottom-actions">
          <AppButton variant="primary-outline" leadingIcon={<SvgIcon name="xls" />} label="Kết xuất báo cáo" onClick={exportReport} />
          {canPublish && <AppButton variant="success" leadingIcon={<SvgIcon name="globe" />} label="Đăng bài" onClick={openPublish} />}
        </div>
      </div>

      <EventDialog
        open={dialog === 'confirm'}
        onClose={() => setDialog(null)}
        tone="success"
        icon={<SvgIcon name="globe-30" size={30} />}
        width={560}
        // Sheet điện thoại (Figma mobile) khác hộp máy tính: tiêu đề đủ, không mô tả, chọn lại thời điểm + vị trí hiển thị.
        title={touch ? 'Đăng bài tổng hợp sự kiện' : 'Đăng bài tổng hợp'}
        description={
          touch
            ? undefined
            : 'Bài đã được phê duyệt. Sau khi đăng, người dùng xem được bài tại trang sự kiện và tra cứu trong mục Tin tức › Tổng hợp sự kiện.'
        }
        confirmLabel="Đăng bài"
        confirmIcon={<SvgIcon name="globe" />}
        onConfirm={() => {
          if (when === 'schedule' && !at) return message.warning('Chọn thời điểm hẹn giờ đăng')
          onPublished()
          setDialog('done')
        }}
      >
        {touch ? (
          <>
            <PublishTime when={when} onWhen={setWhen} at={at} onAt={setAt} label="Thời điểm đăng" />
            <fieldset className="ev-publish-time">
              <legend>Vị trí hiển thị</legend>
              <Checkbox.Group
                className="ev-radio-col"
                value={places}
                onChange={(v) => setPlaces(v as string[])}
                options={[
                  { value: 'event', label: 'Trang chi tiết sự kiện' },
                  { value: 'news', label: 'Tin tức › Tổng hợp sự kiện' },
                  { value: 'home', label: 'Khối nổi bật trang chủ' },
                ]}
              />
            </fieldset>
          </>
        ) : (
        <dl className="ev-kv">
          <div>
            <dt>Thời điểm đăng</dt>
            <dd>{when === 'now' ? 'Đăng ngay' : at}</dd>
          </div>
          <div>
            <dt>Vị trí hiển thị</dt>
            <dd>Trang sự kiện, Tổng hợp sự kiện</dd>
          </div>
          <div>
            <dt>Email cho DN tham dự</dt>
            <dd>{event.checkedIn ?? 0} doanh nghiệp</dd>
          </div>
        </dl>
        )}
      </EventDialog>

      <EventDialog
        open={dialog === 'done'}
        onClose={() => setDialog(null)}
        tone="success"
        icon={<SvgIcon name="check-30" size={30} />}
        width={560}
        title="Đăng bài thành công"
        description="Bài đăng tổng hợp sự kiện thành công."
        actions={
          <>
            <AppButton variant="primary-outline" block leadingIcon={<SvgIcon name="list" />} label="Về danh sách" href={EVENTS_PATH} />
            {/* ponytail: trang bài trên Cổng chưa dựng, link sẽ ra 404 cho tới khi có mục Tổng hợp sự kiện. */}
            <AppButton block leadingIcon={<SvgIcon name="eye" />} label="Xem bài đăng" href={url} />
          </>
        }
      >
        <div className="ev-url">
          <SvgIcon name="globe" />
          <span>{url}</span>
          <button type="button" onClick={copy}>
            Sao chép
          </button>
        </div>
      </EventDialog>
    </div>
  )
}

/** Danh sách tài liệu: icon + tên + dung lượng + nút tải (Figma "Tài liệu sự kiện"). */
export function DocList({ docs }: { docs: { name: string; size: string }[] }) {
  const { message } = App.useApp()
  return (
    <ul className="ev-docs">
      {docs.map((d) => (
        <li key={d.name}>
          <SvgIcon name="file-18" size={18} />
          <span className="ev-doc-name">{d.name}</span>
          <span className="ev-muted">{d.size}</span>
          {/* ponytail: dữ liệu mẫu chưa có tệp thật; có API thì đổi thành link tải. */}
          <AppButton
            size="sm"
            variant="primary-outline"
            className="ev-icon-btn"
            aria-label={`Tải ${d.name}`}
            // Máy tính: download 16 trong nút viền; điện thoại CSS bỏ khung nút, hiện bản 18px (Figma mobile).
            leadingIcon={
              <>
                <SvgIcon name="download" className="ev-desktop-icon" />
                <SvgIcon name="download-18" size={18} className="ev-mobile-icon" />
              </>
            }
            onClick={() => message.info('Tệp mẫu, chưa có tệp để tải')}
          />
        </li>
      ))}
    </ul>
  )
}
