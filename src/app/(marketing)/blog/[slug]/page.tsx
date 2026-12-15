/**
 * "/blog/[slug]": bài mẫu của bản base không còn; Tin tức nằm ở /tin-tuc. Chuyển hướng vĩnh viễn về danh sách tin
 * (slug bài base không trùng slug tin) để link cũ không ra 404.
 */

import { permanentRedirect } from 'next/navigation'
import { NEWS_PATH } from '@/core/services/news'

export default function BlogPostPage() {
  permanentRedirect(NEWS_PATH)
}
