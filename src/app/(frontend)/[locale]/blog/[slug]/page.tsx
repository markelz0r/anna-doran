import type { ComponentProps } from 'react'
import Image from 'next/image'
import { notFound, redirect } from 'next/navigation'
import { ArrowLeft, ArrowRight, Lightbulb } from 'lucide-react'
import { getTranslations } from 'next-intl/server'
import { getPayload } from 'payload'
import config from '@payload-config'
import type { SerializedBlockNode } from '@payloadcms/richtext-lexical'
import { LinkJSXConverter, RichText, type JSXConvertersFunction } from '@payloadcms/richtext-lexical/react'
import { Button } from '@/components/ui/button'
import { Newsletter } from '@/components/sections/Newsletter'
import { formatPostDate, headingId, imagePosition, nodeText, postHeadings, postImage, titleLines, type Post, type PostImage } from '@/lib/posts'
import { ORGANIZATION_ID, PERSON_ID, SITE_URL } from '@/lib/site'

export const dynamic = 'force-dynamic'

type Params = Promise<{ locale: string; slug: string }>
type RichTextData = ComponentProps<typeof RichText>['data']

async function getPost(slug: string) {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'posts',
    where: { and: [{ slug: { equals: slug } }, { _status: { equals: 'published' } }] },
    limit: 1,
    depth: 1,
    locale: 'en',
    overrideAccess: false,
  })
  return (docs[0] as unknown as Post | undefined) ?? null
}

// Links to another article picked inside the editor are stored as a document
// reference, not a URL, so they need turning into a real address.
const converters: JSXConvertersFunction = ({ defaultConverters }) => ({
  ...defaultConverters,
  ...LinkJSXConverter({
    internalDocToHref: ({ linkNode }) => {
      const doc = linkNode.fields.doc as { relationTo?: string; value?: unknown } | undefined
      const slug =
        doc?.relationTo === 'posts' && doc.value && typeof doc.value === 'object'
          ? (doc.value as { slug?: string }).slug
          : undefined
      return slug ? `/en/blog/${slug}` : '/en'
    },
  }),
  // H2s get an id so the "In this article" list can link to them.
  heading: ({ node, nodesToJSX }) => {
    const Tag = node.tag
    const id = Tag === 'h2' ? headingId(nodeText(node)) : undefined
    return <Tag id={id}>{nodesToJSX({ nodes: node.children })}</Tag>
  },
  table: ({ node, nodesToJSX }) => (
    <div className="blog-table">
      <table>
        <tbody>{nodesToJSX({ nodes: node.children })}</tbody>
      </table>
    </div>
  ),
  tablerow: ({ node, nodesToJSX }) => <tr>{nodesToJSX({ nodes: node.children })}</tr>,
  tablecell: ({ node, nodesToJSX }) => {
    const Tag = node.headerState > 0 ? 'th' : 'td'
    return (
      <Tag colSpan={node.colSpan && node.colSpan > 1 ? node.colSpan : undefined}>
        {nodesToJSX({ nodes: node.children })}
      </Tag>
    )
  },
  blocks: {
    tip: ({ node }: { node: SerializedBlockNode }) => {
      const fields = node.fields as { title?: string; content?: RichTextData }
      return (
        <aside className="blog-tip">
          <p className="blog-tip-title">
            <Lightbulb className="h-5 w-5" aria-hidden="true" />
            {fields.title || 'Tip'}
          </p>
          {fields.content && <RichText data={fields.content} converters={converters} disableContainer />}
        </aside>
      )
    },
    illustration: ({ node }: { node: SerializedBlockNode }) => {
      const { image, position = 'right' } = node.fields as { image?: PostImage | string | null; position?: string }
      if (!image || typeof image !== 'object' || !image.url) return null
      return (
        <figure className={`blog-illustration blog-illustration-${position}`}>
          <Image
            src={image.url}
            alt={image.alt || ''}
            width={image.width ?? 600}
            height={image.height ?? 600}
            sizes={position === 'wide' ? '(max-width: 768px) 100vw, 768px' : '200px'}
          />
        </figure>
      )
    },
    steps: ({ node }: { node: SerializedBlockNode }) => {
      const { steps = [] } = node.fields as { steps?: { id?: string; label?: string; title: string; text?: string }[] }
      return (
        <ol className="blog-steps">
          {steps.map((step, index) => (
            <li key={step.id ?? index}>
              <span className="blog-steps-number" aria-hidden="true">{index + 1}</span>
              {step.label && <span className="blog-steps-label">{step.label}</span>}
              <span className="blog-steps-title">{step.title}</span>
              {step.text && <span className="blog-steps-text">{step.text}</span>}
            </li>
          ))}
        </ol>
      )
    },
  },
})

export async function generateMetadata({ params }: { params: Params }) {
  const { slug } = await params
  const post = await getPost(slug)
  if (!post) return {}

  const image = postImage(post)
  const url = `${SITE_URL}/en/blog/${post.slug}`
  return {
    // Google shows about 60 characters of a title, so the name is only added when it fits.
    title: post.title.length <= 46 ? `${post.title} | Anna Doran` : post.title,
    description: post.excerpt,
    alternates: { canonical: url },
    openGraph: {
      type: 'article',
      url,
      title: post.title,
      description: post.excerpt,
      publishedTime: post.publishedDate,
      modifiedTime: post.updatedAt,
      authors: ['Anna Doran'],
      images: image?.url ? [{ url: new URL(image.url, SITE_URL).toString(), alt: image.alt || post.title }] : undefined,
    },
  }
}

export default async function BlogPostPage({ params }: { params: Params }) {
  const { locale, slug } = await params
  // English-only blog: see the note on the blog listing page.
  if (locale !== 'en') redirect('/ru')

  const post = await getPost(slug)
  if (!post) notFound()

  const t = await getTranslations({ locale, namespace: 'blog' })
  const image = postImage(post)
  const url = `${SITE_URL}/en/blog/${post.slug}`
  const [mainTitle, subTitle] = titleLines(post.title)
  // Articles saved before the "In this article" setting existed have no value, so they keep the list.
  const headings = post.showContents === false ? [] : postHeadings(post.content)

  // BlogPosting structured data — helps search engines show the author and date.
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt,
    datePublished: post.publishedDate,
    dateModified: post.updatedAt,
    mainEntityOfPage: url,
    image: image?.url ? new URL(image.url, SITE_URL).toString() : undefined,
    author: { '@type': 'Person', '@id': PERSON_ID, name: 'Anna Doran', jobTitle: 'Dietitian', url: `${SITE_URL}/en/about` },
    publisher: { '@type': 'Organization', '@id': ORGANIZATION_ID, name: 'Anna Doran Health', url: SITE_URL },
  }

  return (
    <>
      <article className="py-10 md:py-16">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <div className="container mx-auto px-3 sm:px-4 max-w-3xl">
          <a href="/en/blog" className="inline-flex items-center gap-2 text-primary hover:underline mb-8 text-sm">
            <ArrowLeft className="h-4 w-4" />
            {t('backToBlog')}
          </a>

          <header className="mb-8">
            <h1 className="font-[family-name:var(--font-heading)] text-[32px] md:text-[42px] font-medium leading-tight text-foreground mb-4">
              {mainTitle}
              {subTitle && <span className="block">{subTitle}</span>}
            </h1>
            <p className="text-sm text-muted-foreground">
              {t('byline')} · <time dateTime={post.publishedDate}>{formatPostDate(post.publishedDate)}</time>
            </p>
          </header>

          {image?.url && (
            <div className="relative aspect-[16/9] rounded-2xl overflow-hidden bg-muted mb-10">
              <Image
                src={image.url}
                alt={image.alt || ''}
                fill
                priority
                className="object-cover"
                style={{ objectPosition: imagePosition(image) }}
                sizes="(max-width: 768px) 100vw, 768px"
              />
            </div>
          )}

          {headings.length > 2 && (
            <nav aria-labelledby="in-this-article" className="mb-10 rounded-2xl border border-border p-5 md:p-6">
              <p id="in-this-article" className="font-medium text-foreground mb-3">
                {t('inThisArticle')}
              </p>
              <ol className="space-y-1.5 text-[15px] list-decimal pl-5 marker:text-muted-foreground">
                {headings.map((heading) => (
                  <li key={heading.id}>
                    <a href={`#${heading.id}`} className="text-primary hover:underline underline-offset-2">
                      {heading.text}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          )}

          <RichText data={post.content as RichTextData} converters={converters} className="blog-content" />

          <p className="mt-12 pt-6 border-t border-border text-sm text-muted-foreground leading-relaxed">
            {t('disclaimer')}
          </p>

          <div className="mt-10 rounded-2xl bg-card border border-border p-6 md:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
            <p className="text-[16px] text-foreground">{t('ctaText')}</p>
            <Button asChild className="bg-primary hover:bg-primary/90 shrink-0">
              <a href="/en#contacts" className="inline-flex items-center gap-2">
                {t('ctaButton')}
                <ArrowRight className="h-4 w-4" />
              </a>
            </Button>
          </div>
        </div>
      </article>
      <Newsletter />
    </>
  )
}
