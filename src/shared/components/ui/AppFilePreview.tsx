'use client'

/**
 * Modal xem trước file (bản React của app-file-preview bên quân huấn).
 * PDF hiển thị trong iframe; định dạng khác chỉ cho tải xuống.
 * Không gắn với service cụ thể: truyền loadFile: () => Promise<Blob>
 * (vd () => axiosClient.getInstance().get<Blob>(API.FILE(id), { responseType: 'blob' }).then((r) => r.data)).
 */

import { useEffect, useState } from 'react'
import { App, Spin } from 'antd'
import { DownloadOutlined, FileOutlined } from '@ant-design/icons'
import { AppButton } from '@/shared/components/ui/AppButton'
import { AppModal } from '@/shared/components/ui/AppModal'

export type AppFilePreviewProps = {
  open: boolean
  onClose: () => void
  fileName: string
  /** Đuôi file, vd "pdf", "docx". Chỉ PDF xem trực tiếp được. */
  fileType: string
  /** Tải nội dung file, vd `() => axiosClient.getInstance().get<Blob>(url, { responseType: 'blob' }).then((r) => r.data)`. */
  loadFile: () => Promise<Blob>
}

export function AppFilePreview({ open, onClose, fileName, fileType, loadFile }: AppFilePreviewProps) {
  const { message } = App.useApp()
  const [blobUrl, setBlobUrl] = useState<string | null>(null)
  const [failed, setFailed] = useState(false)
  const [downloading, setDownloading] = useState(false)
  const isPdf = fileType.toLowerCase() === 'pdf'
  const loading = open && isPdf && !blobUrl && !failed

  useEffect(() => {
    if (!open || !isPdf) return
    let url: string | null = null
    let cancelled = false
    loadFile()
      .then((blob) => {
        if (cancelled) return
        url = URL.createObjectURL(blob)
        setBlobUrl(url)
      })
      .catch(() => {
        if (cancelled) return
        setFailed(true)
        message.error('Không thể tải file để xem trước')
      })
    return () => {
      cancelled = true
      if (url) URL.revokeObjectURL(url)
      setBlobUrl(null)
      setFailed(false)
    }
    // loadFile thường là arrow function mới mỗi lần render: chỉ tải lại khi mở modal.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, isPdf])

  const download = async () => {
    setDownloading(true)
    try {
      const url = URL.createObjectURL(await loadFile())
      const a = document.createElement('a')
      a.href = url
      a.download = fileName
      a.click()
      URL.revokeObjectURL(url)
    } catch {
      message.error('Không thể tải file')
    } finally {
      setDownloading(false)
    }
  }

  return (
    <AppModal
      open={open}
      title="Xem trước tài liệu"
      onCancel={onClose}
      cancelText="Đóng"
      width={isPdf ? 900 : 480}
    >
      <div className="app-file-preview">
        <div className="app-file-preview-header">
          <FileOutlined aria-hidden="true" />
          <span className="app-file-preview-name">{fileName}</span>
          <AppButton
            variant="secondary-outline"
            size="sm"
            leadingIcon={<DownloadOutlined />}
            label="Tải xuống"
            loading={downloading}
            onClick={download}
          />
        </div>
        {isPdf ? (
          <Spin spinning={loading} description="Đang tải tài liệu...">
            {blobUrl ? (
              <iframe src={blobUrl} title={fileName} className="app-file-preview-iframe" />
            ) : (
              <div className="app-file-preview-iframe" />
            )}
          </Spin>
        ) : (
          <div className="app-file-preview-unsupported">
            <p>
              Định dạng <strong>.{fileType}</strong> không hỗ trợ xem trước trực tiếp.
            </p>
            <p>Vui lòng tải xuống để mở tài liệu.</p>
          </div>
        )}
      </div>
    </AppModal>
  )
}
