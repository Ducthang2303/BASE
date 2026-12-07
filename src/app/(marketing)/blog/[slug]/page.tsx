import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getPost, posts } from '@/lib/data/posts'
import { buildMetadata } from '@/lib/seo/metadata'
import { articleSchema } from '@/lib/seo/schema'
import { Breadcrumb } from '@/components/seo/Breadcrumb'
import { JsonLd } from '@/components/seo/JsonLd'
import { Tag } from '@/components/ui/antd'

type Props = { params: Promise<{ slug: string }> }

export function generateStaticParams() {
  return posts.map((post) => ({ slug: post.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const post = getPost(slug)
  if (!post) notFound()
  return buildMetadata({
    title: post.title,
    description: post.description,
    path: `/blog/${slug}`,
    image: post.image,
    article: {
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt,
      authors: [post.author],
    },
  })
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params
  const post = getPost(slug)
  if (!post) notFound()
  const path = `/blog/${slug}`

  return (
    <article>
      <Breadcrumb
        items={[
          { name: 'Trang chủ', path: '/' },
          { name: 'Blog', path: '/blog' },
          { name: post.title, path },
        ]}
      />
      <h1>{post.title}</h1>
      <p>
        <Tag>{post.author}</Tag>
        <time dateTime={post.publishedAt}>{post.publishedAt}</time>
      </p>
      {post.content.map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}
      <JsonLd data={articleSchema(post, path)} />
    </article>
  )
}
