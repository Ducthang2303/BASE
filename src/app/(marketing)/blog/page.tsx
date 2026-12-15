/**
 * "/blog": route cũ của bản base, nay Tin tức nằm ở /tin-tuc. Giữ file để link /blog đã chia sẻ không ra 404:
 * chuyển hướng vĩnh viễn (308) sang /tin-tuc.
 */

import { permanentRedirect } from 'next/navigation'
import { NEWS_PATH } from '@/core/services/news'

export default function BlogPage() {
  permanentRedirect(NEWS_PATH)
}
