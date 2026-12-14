/**
 * Thanh tiến độ 4 bước nộp hồ sơ (Figma "Tiến độ hồ sơ"), dùng chung cho các bước.
 * HTML thuần → gọi thẳng được từ Server Component.
 *
 * @param current Bước đang làm (đếm từ 0); các bước trước hiện dấu ✓.
 */

const STEPS = [
  { title: 'Thông tin hồ sơ', description: 'Nhập các biểu mẫu' },
  { title: 'Thành phần hồ sơ', description: 'Đính kèm tài liệu' },
  { title: 'Kiểm tra hồ sơ', description: 'Xem trước và xác nhận' },
  { title: 'Nộp hồ sơ', description: 'Gửi và nhận kết quả gửi' },
]

export function ApplicationProgress({ current }: { current: number }) {
  return (
    <ol className="application-progress" aria-label="Tiến độ hồ sơ">
      {STEPS.map((step, i) => (
        <li key={step.title} className={i < current ? 'is-done' : undefined} aria-current={i === current ? 'step' : undefined}>
          <span className="application-step-number">{i < current ? '✓' : i + 1}</span>
          <strong>{step.title}</strong>
          <small>{step.description}</small>
        </li>
      ))}
    </ol>
  )
}
