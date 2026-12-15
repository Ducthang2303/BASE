/**
 * Route `/bieu-mau/[id]/sua`: builder, chỉ vai trò Quản trị (noIndex).
 */

import { buildMetadata } from '@/core/utils/helpers/seo-metadata'
import { FormBuilder } from '@/features/bieu-mau/FormBuilder'
import { RequireRole } from '@/features/bieu-mau/RequireRole'

type Props = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props) {
  const { id } = await params
  return buildMetadata({ title: 'Chỉnh sửa form', path: `/bieu-mau/${id}/sua`, noIndex: true })
}

export default async function EditFormPage({ params }: Props) {
  const { id } = await params
  return (
    <div className="eform-wide">
      <h1>Chỉnh sửa form</h1>
      <RequireRole action="form:edit">
        <FormBuilder formId={id} />
      </RequireRole>
    </div>
  )
}
