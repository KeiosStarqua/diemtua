import { createFileRoute, Link } from '@tanstack/react-router'
import { useMemo, useState } from 'react'
import { ArrowRight, BookOpen, CalendarDays, Clock, UserRound } from 'lucide-react'
import { cn } from 'cn'
import {
  ARTICLES,
  ARTICLE_KINDS,
  KNOWLEDGE_CATEGORIES,
  type ArticleKind,
  type KnowledgeCategory,
} from '../../data/knowledge'
import { formatDate } from '../../lib/geo'
import { Badge } from '../../components/ui/badge'
import { Toggle } from '../../components/ui/toggle'

export const Route = createFileRoute('/knowledge/')({
  component: KnowledgeIndex,
})

const KIND_STYLES: Record<ArticleKind, string> = {
  research: 'border-info/30 bg-info/10 text-info',
  guidance: 'border-primary/30 bg-primary-soft text-primary-hover',
  experience: 'border-warning/30 bg-warning/10 text-warning',
}

const KIND_ORDER = Object.keys(ARTICLE_KINDS) as ArticleKind[]

function KnowledgeIndex() {
  const [category, setCategory] = useState<KnowledgeCategory | 'all'>('all')

  const counts = useMemo(() => {
    const result = Object.fromEntries(KNOWLEDGE_CATEGORIES.map((item) => [item, 0])) as Record<
      KnowledgeCategory,
      number
    >
    for (const article of ARTICLES) result[article.category] += 1
    return result
  }, [])

  const articles = useMemo(() => {
    const filtered =
      category === 'all'
        ? ARTICLES
        : ARTICLES.filter((article) => article.category === category)
    return [...filtered].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
  }, [category])

  const showFeatured = category === 'all'

  return (
    <main className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6">
      <header className="mb-8 grid gap-6 border-b border-line pb-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:items-start">
        <div className="max-w-3xl">
          <p className="m-0 mb-2 text-xs font-semibold tracking-wide text-primary uppercase">
            Kiến thức về đa dạng thần kinh
          </p>
          <h1 className="mt-0 mb-3 text-[32px] leading-tight font-semibold text-balance text-ink">
            Hiểu và đồng hành cùng trẻ có nhu cầu đặc biệt
          </h1>
          <p className="m-0 text-base text-pretty text-ink-soft">
            Thư viện bài viết dễ hiểu cho phụ huynh, ghi rõ tác giả, người thẩm định, ngày
            cập nhật và nguồn tham khảo.
          </p>
        </div>

        <section
          aria-labelledby="cach-doc-thu-vien"
          className="rounded-lg border border-line bg-primary-soft/60 p-4 sm:p-5"
        >
          <h2 id="cach-doc-thu-vien" className="mt-0 mb-3 text-sm font-semibold text-ink">
            Cách đọc thư viện
          </h2>
          <dl className="m-0 grid gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-1 lg:gap-3">
            {KIND_ORDER.map((kind) => (
              <div key={kind} className="grid gap-1">
                <dt className="m-0">
                  <Badge variant="outline" className={KIND_STYLES[kind]}>
                    {ARTICLE_KINDS[kind].label}
                  </Badge>
                </dt>
                <dd className="m-0 text-xs leading-relaxed text-ink-soft">
                  {ARTICLE_KINDS[kind].note}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      </header>

      <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
        <div
          className="no-scrollbar -mx-4 -my-1.5 flex min-w-0 gap-2 overflow-x-auto px-4 py-1.5 sm:mx-0 sm:my-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:py-0"
          role="group"
          aria-label="Lọc theo chủ đề"
        >
          <Toggle
            variant="outline"
            size="lg"
            pressed={category === 'all'}
            onPressedChange={() => setCategory('all')}
          >
            Tất cả
            <span className="rounded-full bg-background px-1.5 text-[11px] font-semibold text-ink-soft">
              {ARTICLES.length}
            </span>
          </Toggle>
          {KNOWLEDGE_CATEGORIES.map((item) => (
            <Toggle
              key={item}
              variant="outline"
              size="lg"
              pressed={category === item}
              onPressedChange={() => setCategory(item)}
            >
              {item}
              <span className="rounded-full bg-background px-1.5 text-[11px] font-semibold text-ink-soft">
                {counts[item]}
              </span>
            </Toggle>
          ))}
        </div>
        <p className="m-0 text-sm text-ink-soft sm:shrink-0" aria-live="polite">
          {articles.length} bài viết
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {articles.map((article, index) => {
          const featured = showFeatured && index === 0
          const kindLabel = ARTICLE_KINDS[article.kind].label
          return (
            <Link
              key={article.slug}
              to="/knowledge/$slug"
              params={{ slug: article.slug }}
              className={cn(
                'group flex flex-col rounded-card border border-line bg-surface p-5 text-ink no-underline shadow-xs transition-[border-color,box-shadow] hover:border-primary/40 hover:text-ink hover:shadow-md focus-visible:border-ring motion-reduce:transition-none',
                featured && 'md:col-span-2 md:p-6',
              )}
            >
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <Badge variant="outline" className={KIND_STYLES[article.kind]}>
                  {kindLabel}
                </Badge>
                {article.category !== kindLabel && (
                  <span className="text-xs font-medium text-ink-soft">
                    {article.category}
                  </span>
                )}
              </div>
              <h2
                className={cn(
                  'm-0 mb-2 text-balance leading-snug font-semibold text-ink group-hover:text-primary',
                  featured ? 'text-2xl' : 'text-xl',
                )}
              >
                {article.title}
              </h2>
              <p
                className={cn(
                  'mt-0 mb-4 flex-1 text-pretty leading-relaxed text-ink-soft',
                  featured ? 'max-w-3xl text-base' : 'text-sm',
                )}
              >
                {article.summary}
              </p>
              <div className="mb-4 space-y-1 text-xs text-ink-soft">
                <p className="m-0 flex items-center gap-1.5">
                  <UserRound size={14} aria-hidden />
                  Tác giả: {article.author}
                </p>
                {article.reviewer && (
                  <p className="m-0 flex items-center gap-1.5">
                    <BookOpen size={14} aria-hidden />
                    Thẩm định: {article.reviewer}
                  </p>
                )}
                <p className="m-0 flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarDays size={14} aria-hidden />
                    Cập nhật {formatDate(article.updatedAt)}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock size={14} aria-hidden />
                    {article.readMinutes} phút đọc
                  </span>
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary group-hover:text-primary-hover">
                Đọc bài viết
                <ArrowRight
                  size={16}
                  aria-hidden
                  className="transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
                />
              </span>
            </Link>
          )
        })}
      </div>
    </main>
  )
}
