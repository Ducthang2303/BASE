/**
 * Route `/phe-duyet-su-kien/[id]`: xem xét và phê duyệt / từ chối một sự kiện (noIndex).
 * Chỉ sự kiện đang chờ phê duyệt; còn lại 404 (đã xử lý thì không còn gì để duyệt).
 */

import { notFound } from 'next/navigation'
import { getEvent, isEventReview } from '@/core/services/events'
import { buildMetadata } from '@/core/utils/helpers/seo-metadata'
import { ReviewDetail } from '@/features/su-kien/ReviewDetail'

type Props = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props) {
  const { id } = await params
  return buildMetadata({ title: `Phê duyệt: ${getEvent(id)?.title ?? 'sự kiện'}`, path: `/phe-duyet-su-kien/${id}`, noIndex: true })
}

export default async function EventReviewPage({ params }: Props) {
  const { id } = await params
  const event = getEvent(id)
  if (!event || !isEventReview(event)) notFound()
  return <ReviewDetail key={id} event={event} kind="event" />
}
