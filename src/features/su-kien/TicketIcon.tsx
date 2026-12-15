/**
 * Icon vé tham dự (Figma dùng icon ticket ở nút "Đăng ký tham dự", tiêu đề popup, dòng mã vé).
 * @ant-design/icons không có icon vé nên vẽ SVG; class "anticon" để căn như icon antd trong nút.
 */

/** Icon vé (Figma dùng icon ticket, @ant-design/icons không có). */
export function TicketIcon() {
  return (
    <svg className="anticon" width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v3a2 2 0 0 0 0 4v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-3a2 2 0 0 0 0-4z" />
      <path d="M9 9h6M9 15h6" />
    </svg>
  )
}
