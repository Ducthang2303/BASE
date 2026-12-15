/**
 * Cột phải trang phản ánh (Figma): "Thống kê", "Quy trình xử lý", "Hỗ trợ doanh nghiệp". Ẩn trên điện thoại.
 */

import { FEEDBACK_SUPPORT_LINKS, PROCESS_STEPS } from '@/core/services/feedback'
import { SectionCard } from '@/shared/components/ui/SectionCard'
import { SupportBox } from '@/shared/components/ui/SupportBox'
import type { FeedbackStat } from '@/core/types/feedback'

export function FeedbackSidebar({ statsTitle, stats }: { statsTitle: string; stats: FeedbackStat[] }) {
  return (
    <aside className="fb-side">
      <SectionCard title={statsTitle}>
        <dl className="fb-stats">
          {stats.map((s) => (
            <div key={s.label} className={`is-${s.tone}`}>
              <dd>{s.value}</dd>
              <dt>{s.label}</dt>
            </div>
          ))}
        </dl>
      </SectionCard>
      <SectionCard title="Quy trình xử lý">
        <ol className="fb-steps">
          {PROCESS_STEPS.map((step, i) => (
            <li key={step.title}>
              <span aria-hidden>{i + 1}</span>
              <div>
                <strong>{step.title}</strong>
                <small>{step.note}</small>
              </div>
            </li>
          ))}
        </ol>
      </SectionCard>
      <SupportBox className="fb-support" links={FEEDBACK_SUPPORT_LINKS} />
    </aside>
  )
}
