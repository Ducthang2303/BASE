/**
 * Route `/quan-ly-su-kien/them-moi`: form thêm mới sự kiện (noIndex).
 */

import { buildMetadata } from '@/core/utils/helpers/seo-metadata'
import { EventForm } from '@/features/su-kien/EventForm'

export const metadata = buildMetadata({ title: 'Thêm mới sự kiện', path: '/quan-ly-su-kien/them-moi', noIndex: true })

export default function NewEventPage() {
  return <EventForm />
}
