/**
 * Route `/quan-ly-su-kien/[id]`: chi tiết sự kiện (noIndex). `?tab=attendees|summary` mở thẳng tab tương ứng
 * (link "Xem người tham dự", "Đăng bài" từ danh sách).
 */

import { notFound } from 'next/navigation'
import { getEvent } from '@/core/services/events'
import { buildMetadata } from '@/core/utils/helpers/seo-metadata'
import { EventDetail, type EventTab } from '@/features/su-kien/EventDetail'

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ tab?: string }> }

const TABS: EventTab[] = ['info', 'attendees', 'summary']

export async function generateMetadata({ params }: Props) {
  const { id } = await params
  const event = getEvent(id)
  return buildMetadata({ title: event?.title ?? 'Chi tiết sự kiện', path: `/quan-ly-su-kien/${id}`, noIndex: true })
}

export default async function EventDetailPage({ params, searchParams }: Props) {
  const [{ id }, { tab }] = await Promise.all([params, searchParams])
  const event = getEvent(id)
  if (!event) notFound()
  // Tab lạ trên URL thì về tab mặc định, không để màn hình trống.
  const initialTab = TABS.includes(tab as EventTab) ? (tab as EventTab) : 'info'
  return <EventDetail key={id} event={event} initialTab={initialTab} />
}
