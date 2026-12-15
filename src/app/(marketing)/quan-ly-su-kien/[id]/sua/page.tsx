/**
 * Route `/quan-ly-su-kien/[id]/sua`: cập nhật sự kiện nháp / bị từ chối, dùng lại form thêm mới (noIndex).
 */

import { notFound } from 'next/navigation'
import { getEvent } from '@/core/services/events'
import { buildMetadata } from '@/core/utils/helpers/seo-metadata'
import { EventForm } from '@/features/su-kien/EventForm'

type Props = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props) {
  const { id } = await params
  return buildMetadata({ title: 'Cập nhật sự kiện', path: `/quan-ly-su-kien/${id}/sua`, noIndex: true })
}

export default async function EditEventPage({ params }: Props) {
  const { id } = await params
  const event = getEvent(id)
  if (!event) notFound()
  return <EventForm event={event} />
}
