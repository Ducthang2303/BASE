'use client'

/**
 * Control tải file cho FormRenderer (dùng trong antd Form.Item): giá trị là `StoredFile[]`.
 * Bản base đọc file thành data URL để lưu localStorage, nên giới hạn dung lượng nhỏ (mặc định 1MB/file).
 * Ảnh được thu nhỏ trước khi kiểm tra dung lượng (ảnh điện thoại thường 2–5MB).
 * Trên điện thoại / app, bấm nút là hệ điều hành tự cho chọn: thư viện ảnh, chụp ảnh, tệp
 * (iOS cần NSCameraUsageDescription trong ios/App/App/Info.plist, đã khai báo).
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

/** Ảnh dài nhất bao nhiêu px sau khi thu nhỏ: đủ đọc rõ giấy tờ chụp bằng điện thoại. */
const MAX_IMAGE_SIDE = 1600

/**
 * Thu nhỏ ảnh chụp/thư viện điện thoại (thường 2–5MB) thành JPEG ≤ 1600px trước khi kiểm tra
 * dung lượng, để người dùng app chọn ảnh từ thư viện không bị báo "vượt quá 1MB".
 * Ảnh động (GIF) và SVG giữ nguyên. Lỗi giải mã (định dạng lạ) → trả file gốc.
 */
async function shrinkImage(file: File): Promise<File> {
  if (!file.type.startsWith('image/') || file.type === 'image/gif' || file.type === 'image/svg+xml') return file
  try {
    const bitmap = await createImageBitmap(file)
    const scale = Math.min(1, MAX_IMAGE_SIDE / Math.max(bitmap.width, bitmap.height))
    // Ảnh đã nhỏ và đủ nhẹ thì thôi, tránh nén lại làm giảm chất lượng.
    if (scale === 1 && file.size <= 512 * 1024) return file
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(bitmap.width * scale)
    canvas.height = Math.round(bitmap.height * scale)
    canvas.getContext('2d')?.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    bitmap.close()
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.82))
    if (!blob || blob.size >= file.size) return file
    const name = file.name.replace(/\.[^.]+$/, '') + '.jpg'
    return new File([blob], name, { type: 'image/jpeg' })
  } catch {
    return file
  }
}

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

  async function addBatch(original: File[]) {
    const batch = await Promise.all(original.map(shrinkImage))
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
