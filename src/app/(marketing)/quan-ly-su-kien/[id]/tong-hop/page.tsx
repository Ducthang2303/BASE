/**
 * Route `/quan-ly-su-kien/[id]/tong-hop`: soạn bài tổng hợp sau sự kiện (noIndex).
 * Chỉ sự kiện đã diễn ra mới soạn được; trạng thái khác trả 404 thay vì mở form vô nghĩa.
 */

import { notFound } from 'next/navigation'
import { getEvent } from '@/core/services/events'
import { buildMetadata } from '@/core/utils/helpers/seo-metadata'
import { SummaryForm } from '@/features/su-kien/SummaryForm'

type Props = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props) {
  const { id } = await params
  return buildMetadata({ title: 'Soạn bài tổng hợp sự kiện', path: `/quan-ly-su-kien/${id}/tong-hop`, noIndex: true })
}

export default async function EventSummaryPage({ params }: Props) {
  const { id } = await params
  const event = getEvent(id)
  if (!event || event.status !== 'finished') notFound()
  return <SummaryForm event={event} />
}
