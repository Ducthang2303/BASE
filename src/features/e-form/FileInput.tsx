'use client'

/**
 * Control tải file cho FormRenderer (dùng trong antd Form.Item): giá trị là `StoredFile[]`.
 * Bản base đọc file thành data URL để lưu localStorage, nên giới hạn dung lượng nhỏ (mặc định 1MB/file).
 */
import { UploadOutlined } from '@ant-design/icons'
import { App, Upload, type UploadFile } from '@/shared/components/ui/antd'
import { AppButton } from '@/shared/components/ui/AppButton'
import { FILE_DEFAULTS } from '@/core/utils/helpers/e-form-factory'
import type { StoredFile } from '@/core/types/e-form'

type Props = {
  value?: StoredFile[]
  onChange?: (files: StoredFile[]) => void
  maxFiles?: number
  maxSizeMB?: number
  id?: string
}

// Bản base lưu file dạng data URL cùng bài nộp. Khi lên server: tải file lên kho riêng
// và chỉ giữ đường dẫn.
const readAsDataUrl = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })

export function FileInput({
  value = [],
  onChange,
  maxFiles = FILE_DEFAULTS.maxFiles,
  maxSizeMB = FILE_DEFAULTS.maxSizeMB,
  id,
}: Props) {
  const { message } = App.useApp()

  const fileList: UploadFile[] = value.map((f, i) => ({
    uid: String(i),
    name: f.name,
    status: 'done',
    url: f.dataUrl,
  }))

  async function addBatch(batch: File[]) {
    const tooBig = batch.filter((f) => f.size > maxSizeMB * 1024 * 1024)
    tooBig.forEach((f) => message.error(`"${f.name}" vượt quá ${maxSizeMB}MB.`))
    const accepted = batch.filter((f) => !tooBig.includes(f))
    const room = maxFiles - value.length
    if (accepted.length > room) message.warning(`Tối đa ${maxFiles} file.`)
    const toRead = accepted.slice(0, Math.max(room, 0))
    if (toRead.length === 0) return
    const stored = await Promise.all(
      toRead.map(async (f) => ({
        name: f.name,
        size: f.size,
        type: f.type,
        dataUrl: await readAsDataUrl(f),
      })),
    )
    onChange?.([...value, ...stored])
  }

  return (
    <Upload
      fileList={fileList}
      multiple={maxFiles > 1}
      beforeUpload={(file, batch) => {
        // Gọi cho từng file trong lô; chỉ xử lý một lần ở file đầu tiên.
        if (file === batch[0]) void addBatch(batch)
        return Upload.LIST_IGNORE
      }}
      onRemove={(file) => {
        onChange?.(value.filter((_, i) => String(i) !== file.uid))
        return false
      }}
    >
      <AppButton
        variant="secondary-outline"
        leadingIcon={<UploadOutlined />}
        disabled={value.length >= maxFiles}
        id={id}
        label={`Chọn file (tối đa ${maxFiles}, mỗi file ≤ ${maxSizeMB}MB)`}
      />
    </Upload>
  )
}
