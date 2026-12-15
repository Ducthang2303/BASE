/**
 * Route `/phe-duyet-su-kien/[id]/tong-hop`: xem xét bài tổng hợp của sự kiện đã diễn ra (noIndex).
 * Chỉ khi bài đang chờ duyệt; còn lại 404.
 */

import { notFound } from 'next/navigation'
import { getEvent, isSummaryReview } from '@/core/services/events'
import { buildMetadata } from '@/core/utils/helpers/seo-metadata'
import { ReviewDetail } from '@/features/su-kien/ReviewDetail'

type Props = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props) {
  const { id } = await params
  const title = getEvent(id)?.summaryPost?.title ?? 'bài tổng hợp'
  return buildMetadata({ title: `Xem xét: ${title}`, path: `/phe-duyet-su-kien/${id}/tong-hop`, noIndex: true })
}

export default async function SummaryReviewPage({ params }: Props) {
  const { id } = await params
  const event = getEvent(id)
  if (!event || !isSummaryReview(event)) notFound()
  return <ReviewDetail key={id} event={event} kind="summary" />
}
