'use client'

/**
 * Trang điền form `/bieu-mau/[id]`: tải form, hiển thị FormRenderer, gửi xong lưu bài nộp.
 * Lỗi lưu (vd bộ nhớ đầy) giữ nguyên dữ liệu đang nhập để người dùng không phải điền lại.
 */
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { App, Card, Result, Spin } from '@/shared/components/ui/antd'
import { AppButton } from '@/shared/components/ui/AppButton'
import { newId } from '@/core/utils/helpers/e-form-factory'
import { getForm, saveSubmission, StorageFullError } from '@/core/services/e-form'
import type { FormSchema } from '@/core/types/e-form'
import { FormRenderer } from './FormRenderer'
import { RequireRole } from './RequireRole'
import { useRole } from './useRole'

export function FillForm({ formId }: { formId: string }) {
  const { message } = App.useApp()
  const { role } = useRole()
  const [schema, setSchema] = useState<FormSchema | null | undefined>(undefined)
  const [done, setDone] = useState(false)

  useEffect(() => {
    getForm(formId).then(setSchema)
  }, [formId])

  if (schema === undefined) return <Spin />
  if (schema === null) {
    return (
      <Result
        status="404"
        title="Không tìm thấy form"
        subTitle="Form có thể đã bị xoá, hoặc được tạo trên trình duyệt khác."
        extra={
          <Link href="/bieu-mau">
            <AppButton label="Về danh sách form" />
          </Link>
        }
      />
    )
  }

  return (
    <RequireRole action="form:fill">
      {done ? (
        <Result
          status="success"
          title="Đã gửi thành công"
          subTitle={`Cảm ơn bạn đã điền "${schema.title}".`}
          extra={[
            <AppButton key="again" label="Gửi bài khác" onClick={() => setDone(false)} />,
            <Link key="list" href="/bieu-mau">
              <AppButton variant="secondary-outline" label="Về danh sách form" />
            </Link>,
          ]}
        />
      ) : (
        <Card>
          <h2 style={{ marginTop: 0 }}>{schema.title}</h2>
          {schema.description && <p>{schema.description}</p>}
          <FormRenderer
            schema={schema}
            onSubmit={async (values) => {
              try {
                await saveSubmission({
                  id: newId(),
                  formId: schema.id,
                  values,
                  submittedBy: role ?? 'user',
                  submittedAt: new Date().toISOString(),
                })
                setDone(true)
              } catch (error) {
                message.error(error instanceof StorageFullError ? error.message : 'Gửi thất bại')
                throw error
              }
            }}
          />
        </Card>
      )}
    </RequireRole>
  )
}
