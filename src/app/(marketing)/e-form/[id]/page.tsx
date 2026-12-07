/**
 * Route `/e-form/[id]`: trang điền form (noIndex).
 */

import { buildMetadata } from '@/core/utils/helpers/seo-metadata'
import { FillForm } from '@/features/e-form/FillForm'

type Props = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props) {
  const { id } = await params
  return buildMetadata({ title: 'Điền form', path: `/e-form/${id}`, noIndex: true })
}

export default async function FillFormPage({ params }: Props) {
  const { id } = await params
  return (
    <>
      <h1>Điền form</h1>
      <FillForm formId={id} />
    </>
  )
}
