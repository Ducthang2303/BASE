'use client'

/**
 * Tab "Bài tổng hợp" trong chi tiết sự kiện (Figma "Chi tiết sự kiện – Bài tổng hợp chờ đăng").
 * - Có bài: thông báo trạng thái duyệt, quy trình, bản xem bài như trên Cổng; cột bên chọn thời điểm đăng
 *   → hộp thoại "Đăng bài tổng hợp" → "Đăng bài thành công" (đường dẫn bài + sao chép).
 * - Chưa có bài: lời nhắc + nút soạn (sự kiện đã kết thúc).
 * ponytail: đăng bài chỉ đổi state ở màn hình; nối API trong publish().
 */

import { useState } from 'react'
import {
  CheckCircleFilled,
  CheckOutlined,
  ClockCircleOutlined,
  DownloadOutlined,
  EditOutlined,
  EyeOutlined,
  FileExcelOutlined,
  FileTextOutlined,
  GlobalOutlined,
  UnorderedListOutlined,
} from '@ant-design/icons'
import type { EventItem } from '@/core/types/event'
import { AppButton } from '@/shared/components/ui/AppButton'
import { SectionCard } from '@/shared/components/ui/SectionCard'
import { App } from '@/shared/components/ui/antd'
import { EVENTS_PATH } from '@/features/events/EventShell'
import { EventDialog } from '@/features/events/EventDialog'
import { PublishTime } from '@/features/events/EventActions'
import { CoverPlaceholder, EvTag, HistoryList } from '@/features/events/parts'

/** Đường dẫn bài trên Cổng (mục Tin tức › Tổng hợp sự kiện). */
const postPath = (slug: string) => `/tin-tuc/tong-hop-su-kien/${slug}`

export function SummaryTab({ event, onPublished }: { event: EventItem; onPublished: () => void }) {
  const { message } = App.useApp()
  const [when, setWhen] = useState<'now' | 'schedule'>('now')
  const [at, setAt] = useState('')
  const [dialog, setDialog] = useState<'confirm' | 'done' | null>(null)
  const post = event.summaryPost
  const published = event.summary === 'published'
  // Bài còn chờ Kiểm duyệt nội dung: chưa được đăng, ẩn khối "Đăng bài" (dữ liệu mẫu có bài ở trạng thái này).
  const waiting = event.summary === 'pending' || event.summary === 'draft'

  if (!post) {
    return (
      <div className="ev-empty-box">
        <FileTextOutlined />
        <p>
          {event.status === 'finished'
            ? 'Sự kiện đã kết thúc, chưa có bài tổng hợp. Soạn bài để tổng kết kết quả và đăng lên Cổng.'
            : 'Bài tổng hợp được soạn sau khi sự kiện kết thúc.'}
        </p>
        {event.status === 'finished' && (
          <AppButton leadingIcon={<EditOutlined />} label="Soạn bài tổng hợp" href={`${EVENTS_PATH}/${event.id}/tong-hop`} />
        )}
      </div>
    )
  }

  const url = postPath(post.slug)
  const copy = async () => {
    await navigator.clipboard.writeText(`${window.location.origin}${url}`)
    message.success('Đã sao chép đường dẫn')
  }

  return (
    <div className="ev-layout">
      <div className="ev-main">
        {waiting ? (
          <div className="ev-alert is-warning">
            <ClockCircleOutlined />
            <div>
              <strong>Bài tổng hợp đang chờ Kiểm duyệt nội dung phê duyệt</strong>
              <span>Gửi duyệt {event.review?.at} · {event.review?.by}</span>
            </div>
          </div>
        ) : (
          <div className={`ev-alert${published ? ' is-success' : ''}`}>
            <CheckCircleFilled />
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
          {['Soạn bài', 'Gửi duyệt', 'Phê duyệt'].map((s) => (
            <EvTag key={s} tone={waiting && s === 'Phê duyệt' ? 'warning' : 'success'} label={s} />
          ))}
          <EvTag tone={published ? 'success' : waiting ? 'muted' : 'primary'} label="Đăng bài" />
        </div>
        <p className="ev-preview-note">
          <EyeOutlined /> Xem trước bài tổng hợp như hiển thị trên Cổng
        </p>

        <article className="ev-article">
          <div className="ev-article-tags">
            <EvTag tone="danger" label="Tổng hợp sự kiện" dot={false} />
            <EvTag tone="muted" label={`${event.field}`} dot={false} />
          </div>
          <h2>{post.title}</h2>
          <p className="ev-article-meta">
            <span>{published ? 'Đã đăng' : 'Chưa đăng'}</span>
            <span>Biên tập: {post.author}</span>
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
        {!published && !waiting && (
          <SectionCard title="Đăng bài tổng hợp" className="ev-card">
            <PublishTime when={when} onWhen={setWhen} at={at} onAt={setAt} label="Thời điểm đăng" />
            <AppButton
              variant="success"
              block
              leadingIcon={<GlobalOutlined />}
              label="Đăng bài"
              onClick={() => {
                if (when === 'schedule' && !at) return message.warning('Chọn thời điểm hẹn giờ đăng')
                setDialog('confirm')
              }}
            />
          </SectionCard>
        )}
        <SectionCard title="Thao tác" className="ev-card">
          <AppButton
            variant="primary-outline"
            block
            leadingIcon={<FileExcelOutlined />}
            label="Kết xuất báo cáo sự kiện"
            onClick={() => message.info('Báo cáo sự kiện sẽ kết xuất khi có API')}
          />
        </SectionCard>
        <SectionCard title="Lịch sử xử lý" className="ev-card">
          <HistoryList items={event.history} />
        </SectionCard>
      </aside>

      <EventDialog
        open={dialog === 'confirm'}
        onClose={() => setDialog(null)}
        tone="success"
        icon={<GlobalOutlined />}
        title="Đăng bài tổng hợp"
        description="Bài đã được phê duyệt. Sau khi đăng, người dùng xem được bài tại trang sự kiện và tra cứu trong mục Tin tức › Tổng hợp sự kiện."
        confirmLabel="Đăng bài"
        confirmIcon={<GlobalOutlined />}
        onConfirm={() => {
          onPublished()
          setDialog('done')
        }}
      >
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
      </EventDialog>

      <EventDialog
        open={dialog === 'done'}
        onClose={() => setDialog(null)}
        tone="success"
        icon={<CheckOutlined />}
        title="Đăng bài thành công"
        description="Bài đăng tổng hợp sự kiện thành công."
        actions={
          <>
            <AppButton variant="primary-outline" block leadingIcon={<UnorderedListOutlined />} label="Về danh sách" href={EVENTS_PATH} />
            {/* ponytail: trang bài trên Cổng chưa dựng, link sẽ ra 404 cho tới khi có mục Tổng hợp sự kiện. */}
            <AppButton block leadingIcon={<EyeOutlined />} label="Xem bài đăng" href={url} />
          </>
        }
      >
        <div className="ev-url">
          <GlobalOutlined />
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
          <FileTextOutlined />
          <span className="ev-doc-name">{d.name}</span>
          <span className="ev-muted">{d.size}</span>
          {/* ponytail: dữ liệu mẫu chưa có tệp thật; có API thì đổi thành link tải. */}
          <AppButton
            size="sm"
            variant="primary-outline"
            className="ev-icon-btn"
            aria-label={`Tải ${d.name}`}
            leadingIcon={<DownloadOutlined />}
            onClick={() => message.info('Tệp mẫu, chưa có tệp để tải')}
          />
        </li>
      ))}
    </ul>
  )
}
