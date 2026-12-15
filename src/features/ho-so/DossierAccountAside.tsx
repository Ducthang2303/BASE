/**
 * Cột "Tài khoản người dùng" bên trái (Figma "Tra cứu hồ sơ của tôi" và "Bổ sung tài liệu").
 * Không dùng hook nên chạy được cả trong Server Component lẫn DossierList (client).
 * Chưa có đăng nhập nên tên tài khoản là chữ mẫu; các mục menu khác chưa có trang nên không bấm được.
 */

const MENU = [
  'Thông tin tài khoản',
  'Dịch vụ công của tôi',
  'Hồ sơ của tôi',
  'Tài liệu điện tử',
  'Phản ánh, kiến nghị',
  'Hỗ trợ',
]
const ACTIVE_MENU = 'Hồ sơ của tôi'

const two = (n: number) => String(n).padStart(2, '0')

/** `total`: số hồ sơ đã tạo; `supplement`: số hồ sơ cần bổ sung. */
export function DossierAccountAside({ total, supplement }: { total: number; supplement: number }) {
  return (
    <aside className="dossiers-account">
      <span className="dossiers-avatar" aria-hidden>
        NA
      </span>
      <strong>Tài khoản người dùng</strong>
      <small>Thông tin cá nhân / tổ chức</small>
      <dl>
        <div>
          <dd>{two(total)}</dd>
          <dt>Hồ sơ đã tạo</dt>
        </div>
        <div>
          <dd>{two(supplement)}</dd>
          <dt>Cần bổ sung</dt>
        </div>
      </dl>
      <ul>
        {MENU.map((item) => (
          <li key={item} aria-current={item === ACTIVE_MENU ? 'page' : undefined}>
            {item}
          </li>
        ))}
      </ul>
    </aside>
  )
}
