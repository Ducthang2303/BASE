import Link from 'next/link'
import { posts } from '@/lib/data/posts'
import { buildMetadata } from '@/lib/seo/metadata'
import { Card } from '@/components/ui/antd'

export const metadata = buildMetadata({
  title: 'Blog',
  description: 'Bài viết về Next.js, SEO và Ant Design.',
  path: '/blog',
})

export default function BlogPage() {
  return (
    <>
      <h1>Blog</h1>
      <nav aria-label="Breadcrumb" className="breadcrumb">
            NAV
          </nav>
      <ul className="post-list">
        {posts.map((post) => (
          <li key={post.slug}>
            <Card>
              <article>
                <h2>
                  <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                </h2>
                <p>{post.description}</p>
                <time dateTime={post.publishedAt}>{post.publishedAt}</time>
              </article>
            </Card>
          </li>
        ))}
      </ul>
    </>
  )
}
