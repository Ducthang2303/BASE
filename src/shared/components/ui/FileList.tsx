/**
 * Danh sách tệp tải về (Figma "Hướng dẫn sử dụng", "Các tệp đính kèm"): icon PDF đỏ, tên tệp,
 * dòng "PDF · 1,1 MB · 02/12/2026", nút tải bên phải. HTML thuần → dùng được từ Server Component.
 * Cần xem trước PDF trong trang thì dùng AppFilePreview (client) thay vì link tải.
 *
 * @param files Danh sách tệp; `href` là link tải (thẻ <a download>).
 */

import { DownloadOutlined, FilePdfOutlined } from '@/shared/components/ui/icons'

export type FileItem = {
  name: string
  href: string
  /** Dòng phụ dưới tên, vd "PDF · 1,1 MB · 02/12/2026". */
  meta: string
}

export function FileList({ files }: { files: FileItem[] }) {
  return (
    <ul className="file-list">
      {files.map((f) => (
        <li key={f.name} className="file-item">
          <span className="file-item-icon" aria-hidden>
            <FilePdfOutlined />
          </span>
          <span className="file-item-text">
            <strong>{f.name}</strong>
            <small>{f.meta}</small>
          </span>
          <a href={f.href} download className="file-item-download" aria-label={`Tải ${f.name}`}>
            <DownloadOutlined />
          </a>
        </li>
      ))}
    </ul>
  )
}
