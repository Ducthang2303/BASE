'use client'

/**
 * Trang bài nộp `/bieu-mau/[id]/bai-nop` (chỉ Quản trị): bảng bài nộp, xem chi tiết, tải file, xoá.
 */
import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  App,
  Descriptions,
  Drawer,
  Popconfirm,
  Result,
  Space,
  Spin,
  Table,
  Tag,
  type TableColumnsType,
} from '@/shared/components/ui/antd'
// AppTooltip: trên cảm ứng bỏ tooltip để chạm 1 lần là bấm được (iOS nuốt lần chạm đầu).
import { AppTooltip } from '@/shared/components/ui/AppTooltip'
import { useIsTouch } from '@/shared/hooks/useIsTouch'
import { AppButton } from '@/shared/components/ui/AppButton'
import { allFields } from '@/core/utils/helpers/e-form-conditions'
import { roleLabels } from '@/core/utils/helpers/e-form-permissions'
import { deleteSubmission, getForm, listSubmissions } from '@/core/services/e-form'
import type { FormField, FormSchema, StoredFile, Submission } from '@/core/types/e-form'
import { RequireRole } from './RequireRole'

function formatValue(field: FormField, value: unknown): React.ReactNode {
  if (value === undefined || value === null || value === '') return '—'
  if (field.type === 'file') {
    const files = value as StoredFile[]
    if (files.length === 0) return '—'
    return (
      <Space orientation="vertical" size={0}>
        {files.map((f) => (
          <a key={f.name} href={f.dataUrl} download={f.name}>
            {f.name} ({Math.ceil(f.size / 1024)} KB)
          </a>
        ))}
      </Space>
    )
  }
  const labelOf = (v: unknown) =>
    field.options?.find((o) => o.value === v)?.label ?? String(v)
  if (Array.isArray(value)) return value.length ? value.map(labelOf).join(', ') : '—'
  if (field.type === 'date') return new Date(String(value)).toLocaleDateString('vi-VN')
  return labelOf(value)
}

function Submissions({ formId }: { formId: string }) {
  const touch = useIsTouch()
  const { message } = App.useApp()
  const [schema, setSchema] = useState<FormSchema | null | undefined>(undefined)
  const [items, setItems] = useState<Submission[]>([])
  const [viewing, setViewing] = useState<Submission | null>(null)

  useEffect(() => {
    Promise.all([getForm(formId), listSubmissions(formId)]).then(([form, subs]) => {
      setSchema(form)
      setItems(subs)
    })
  }, [formId])

  if (schema === undefined) return <Spin />
  if (schema === null) {
    return (
      <Result
        status="404"
        title="Không tìm thấy form"
        extra={
          <Link href="/bieu-mau">
            <AppButton label="Về danh sách form" />
          </Link>
        }
      />
    )
  }

  const fields = allFields(schema)
  // Hiện 2 trường đầu để nhận diện bài nộp nhanh.
  const previewFields = fields.filter((f) => f.type !== 'file').slice(0, 2)

  const columns: TableColumnsType<Submission> = [
    {
      title: 'Thời gian',
      dataIndex: 'submittedAt',
      width: 180,
      render: (iso: string) => new Date(iso).toLocaleString('vi-VN'),
    },
    ...previewFields.map((f) => ({
      title: (
        <AppTooltip title={f.label} placement="topLeft">
          {f.label}
        </AppTooltip>
      ),
      ellipsis: { showTitle: false },
      render: (_: unknown, s: Submission) => {
        const value = formatValue(f, s.values[f.id])
        return (
          <AppTooltip title={value} placement="topLeft">
            <span>{value}</span>
          </AppTooltip>
        )
      },
    })),
    {
      title: 'Người gửi',
      dataIndex: 'submittedBy',
      width: 120,
      render: (role: Submission['submittedBy']) => <Tag>{roleLabels[role]}</Tag>,
    },
    {
      title: 'Thao tác',
      width: 140,
      render: (_, s) => (
        <Space>
          <AppButton variant="primary-link" size="sm" style={{ padding: 0 }} label="Xem" onClick={() => setViewing(s)} />
          <Popconfirm
            title="Xoá bài nộp này?"
            okText="Xoá"
            cancelText="Huỷ"
            onConfirm={async () => {
              await deleteSubmission(s.id)
              setItems((list) => list.filter((x) => x.id !== s.id))
              message.success('Đã xoá bài nộp')
            }}
          >
            <AppButton variant="danger-link" size="sm" style={{ padding: 0 }} label="Xoá" />
          </Popconfirm>
        </Space>
      ),
    },
  ]

  return (
    <>
      <Space style={{ marginBottom: 16 }} wrap>
        <Link href="/bieu-mau">← Danh sách form</Link>
        <strong>{schema.title}</strong>
        <Tag color="blue">{items.length} bài nộp</Tag>
      </Space>
      <Table<Submission>
        rowKey="id"
        // Cảm ứng: tắt hiệu ứng rê chuột của hàng. Bảng đổi class khi "rê chuột" nên iOS coi lần chạm
        // đầu là rê chuột và nuốt cú bấm vào link trong hàng (phải chạm 2 lần).
        rowHoverable={!touch}
        dataSource={items}
        columns={columns}
        scroll={{ x: 640 }}
        locale={{ emptyText: 'Chưa có bài nộp nào' }}
      />
      <Drawer
        open={!!viewing}
        onClose={() => setViewing(null)}
        title="Chi tiết bài nộp"
        size={520}
      >
        {viewing && (
          <Descriptions column={1} bordered size="small">
            <Descriptions.Item label="Thời gian">
              {new Date(viewing.submittedAt).toLocaleString('vi-VN')}
            </Descriptions.Item>
            {fields
              .filter((f) => f.id in viewing.values)
              .map((f) => (
                <Descriptions.Item key={f.id} label={f.label}>
                  {formatValue(f, viewing.values[f.id])}
                </Descriptions.Item>
              ))}
          </Descriptions>
        )}
      </Drawer>
    </>
  )
}

export function SubmissionList({ formId }: { formId: string }) {
  return (
    <RequireRole action="submission:view">
      <Submissions formId={formId} />
    </RequireRole>
  )
}
