/**
 * Route `/bieu-mau/[id]/bai-nop`: bài nộp của form, chỉ Quản trị (noIndex).
 */

import { buildMetadata } from '@/core/utils/helpers/seo-metadata'
import { SubmissionList } from '@/features/bieu-mau/SubmissionList'

type Props = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props) {
  const { id } = await params
  return buildMetadata({ title: 'Bài nộp', path: `/bieu-mau/${id}/bai-nop`, noIndex: true })
}

export default async function SubmissionsPage({ params }: Props) {
  const { id } = await params
  return (
    <>
      <h1>Bài nộp</h1>
      <SubmissionList formId={id} />
    </>
  )
}
