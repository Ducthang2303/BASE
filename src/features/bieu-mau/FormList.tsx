'use client'

/**
 * Danh sách form `/bieu-mau`: tạo form mới / form mẫu, link Điền / Sửa / Bài nộp / Xoá theo quyền.
 */
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { PlusOutlined } from '@ant-design/icons'
import {
  App,
  Empty,
  Flex,
  Popconfirm,
  Space,
  Table,
  type TableColumnsType,
} from '@/shared/components/ui/antd'
// AppTooltip: trên cảm ứng bỏ tooltip để chạm 1 lần là bấm được (iOS nuốt lần chạm đầu).
import { AppTooltip } from '@/shared/components/ui/AppTooltip'
import { useIsTouch } from '@/shared/hooks/useIsTouch'
import { AppButton } from '@/shared/components/ui/AppButton'
import { allFields } from '@/core/utils/helpers/e-form-conditions'
import { createEmptyForm, createSampleForm } from '@/core/utils/helpers/e-form-factory'
import { deleteForm, listForms, saveForm } from '@/core/services/e-form'
import type { FormSchema } from '@/core/types/e-form'
import { useRole } from './useRole'

const formatDate = (iso: string) => new Date(iso).toLocaleString('vi-VN')

export function FormList() {
  const { message } = App.useApp()
  const router = useRouter()
  const touch = useIsTouch()
  const { can, ready } = useRole()
  const [forms, setForms] = useState<FormSchema[] | null>(null)

  const reload = () => listForms().then(setForms)
  useEffect(() => {
    listForms().then(setForms)
  }, [])

  const create = async (form: FormSchema) => {
    await saveForm(form)
    router.push(`/bieu-mau/${form.id}/sua`)
  }

  const columns: TableColumnsType<FormSchema> = [
    {
      title: 'Tên form',
      dataIndex: 'title',
      ellipsis: { showTitle: false },
      render: (title: string, form) => (
        <AppTooltip title={title} placement="topLeft">
          <Link href={`/bieu-mau/${form.id}`}>{title}</Link>
        </AppTooltip>
      ),
    },
    { title: 'Số bước', render: (_, form) => form.steps.length, width: 90 },
    { title: 'Số trường', render: (_, form) => allFields(form).length, width: 100 },
    { title: 'Cập nhật', dataIndex: 'updatedAt', render: formatDate, width: 180 },
    {
      title: 'Thao tác',
      width: 260,
      render: (_, form) => (
        <Space wrap>
          <Link href={`/bieu-mau/${form.id}`}>Điền</Link>
          {can('form:edit') && <Link href={`/bieu-mau/${form.id}/sua`}>Sửa</Link>}
          {can('submission:view') && <Link href={`/bieu-mau/${form.id}/bai-nop`}>Bài nộp</Link>}
          {can('form:delete') && (
            <Popconfirm
              title="Xoá form và toàn bộ bài nộp?"
              okText="Xoá"
              cancelText="Huỷ"
              onConfirm={async () => {
                await deleteForm(form.id)
                message.success('Đã xoá form')
                reload()
              }}
            >
              <AppButton variant="danger-link" size="sm" style={{ padding: 0 }} label="Xoá" />
            </Popconfirm>
          )}
        </Space>
      ),
    },
  ]

  return (
    <>
      {ready && can('form:create') && (
        <Flex gap={8} justify="flex-end" style={{ marginBottom: 16 }}>
          <AppButton variant="secondary-outline" label="Tạo form mẫu" onClick={() => create(createSampleForm())} />
          <AppButton leadingIcon={<PlusOutlined />} label="Tạo form mới" onClick={() => create(createEmptyForm())} />
        </Flex>
      )}
      <Table<FormSchema>
        rowKey="id"
        // Cảm ứng: tắt hiệu ứng rê chuột của hàng. Bảng đổi class khi "rê chuột" nên iOS coi lần chạm
        // đầu là rê chuột và nuốt cú bấm vào link trong hàng (phải chạm 2 lần).
        rowHoverable={!touch}
        loading={forms === null}
        dataSource={forms ?? []}
        columns={columns}
        pagination={false}
        scroll={{ x: 720 }}
        locale={{
          emptyText: (
            <Empty
              description={
                can('form:create')
                  ? 'Chưa có form nào. Bấm "Tạo form mẫu" để thử nhanh.'
                  : 'Chưa có form nào. Chuyển sang vai trò Quản trị để tạo form.'
              }
            />
          ),
        }}
      />
    </>
  )
}
