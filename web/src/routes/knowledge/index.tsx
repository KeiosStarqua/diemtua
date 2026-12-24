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
import { Button } from '../../components/ui/button'
import { Toggle } from '../../components/ui/toggle'

export const Route = createFileRoute('/knowledge/')({
  component: KnowledgeIndex,
})

const KIND_STYLES: Record<ArticleKind, string> = {
  research: 'border-info/30 bg-info/10 text-info',
  guidance: 'border-primary/30 bg-primary-soft text-primary-hover',
  experience: 'border-warning/40 bg-warning/10 text-ink',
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
      <header className="mb-8 grid gap-6 border-b border-line pb-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:items-start lg:gap-10">
        <div className="max-w-[640px]">
          <h1 className="mt-0 mb-3 text-[28px] leading-tight font-semibold text-balance text-ink sm:text-[32px] sm:leading-[1.3]">
            Hiểu và đồng hành cùng trẻ có nhu cầu đặc biệt
          </h1>
          <p className="m-0 max-w-[58ch] text-base leading-relaxed text-pretty text-ink-soft">
            Thư viện bài viết dễ hiểu cho phụ huynh, ghi rõ tác giả, người thẩm định, ngày
            cập nhật và nguồn tham khảo.
          </p>
        </div>

        <section aria-labelledby="cach-doc-thu-vien" className="min-w-0">
          <h2 id="cach-doc-thu-vien" className="mt-0 mb-2 text-sm leading-snug font-semibold text-ink">
            Cách đọc thư viện
          </h2>
          <dl className="m-0 divide-y divide-line border-y border-line">
            {KIND_ORDER.map((kind) => (
              <div key={kind} className="grid gap-1.5 py-3">
                <dt className="m-0">
                  <Badge variant="outline" className={KIND_STYLES[kind]}>
                    {ARTICLE_KINDS[kind].label}
                  </Badge>
                </dt>
                <dd className="m-0 text-sm leading-relaxed text-ink-soft">
                  {ARTICLE_KINDS[kind].note}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      </header>

      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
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
            <span className="rounded-full bg-background px-1.5 py-0.5 text-xs leading-none font-semibold text-ink-soft tabular-nums">
              {ARTICLES.length}
              <span className="sr-only"> bài viết</span>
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
              <span className="rounded-full bg-background px-1.5 py-0.5 text-xs leading-none font-semibold text-ink-soft tabular-nums">
                {counts[item]}
                <span className="sr-only"> bài viết</span>
              </span>
            </Toggle>
          ))}
        </div>
        <p
          className="m-0 text-sm text-ink-soft sm:shrink-0"
          aria-live="polite"
          aria-atomic="true"
        >
          {articles.length} bài viết
        </p>
      </div>

      {articles.length === 0 ? (
        <div className="rounded-card border border-line bg-surface px-6 py-12 text-center">
          <h2 className="mt-0 mb-2 text-xl leading-snug font-semibold text-balance text-ink">
            Chưa có bài viết trong mục này
          </h2>
          <p className="mx-auto mt-0 mb-5 max-w-[46ch] text-sm leading-relaxed text-pretty text-ink-soft">
            Hãy chọn chủ đề khác hoặc xem toàn bộ thư viện kiến thức.
          </p>
          <Button variant="outline" onClick={() => setCategory('all')}>
            Xem tất cả bài viết
          </Button>
        </div>
      ) : (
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
                  'group flex min-w-0 flex-col rounded-card border border-line bg-surface p-5 text-ink no-underline shadow-xs transition-[border-color,box-shadow] hover:border-primary/50 hover:text-ink hover:shadow-md focus-visible:border-ring motion-reduce:transition-none sm:p-6',
                  featured && 'md:col-span-2',
                )}
              >
                <div className="mb-3 flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
                  <Badge variant="outline" className={KIND_STYLES[article.kind]}>
                    {kindLabel}
                  </Badge>
                  {article.category !== kindLabel && (
                    <span className="text-sm font-medium text-ink-soft">
                      {article.category}
                    </span>
                  )}
                </div>
                <h2
                  className={cn(
                    'm-0 mb-2 text-balance leading-snug font-semibold break-words text-ink group-hover:text-primary',
                    featured ? 'text-2xl' : 'text-xl',
                  )}
                >
                  {article.title}
                </h2>
                <p
                  className={cn(
                    'mt-0 mb-4 flex-1 text-pretty leading-relaxed text-ink-soft',
                    featured ? 'max-w-[65ch] text-base' : 'text-sm',
                  )}
                >
                  {article.summary}
                </p>
                <div className="mb-4 space-y-1.5 text-sm text-ink-soft">
                  <p className="m-0 flex items-start gap-2">
                    <UserRound size={16} aria-hidden className="mt-0.5 shrink-0 text-primary" />
                    <span className="min-w-0 break-words">
                      Tác giả: <span className="text-ink">{article.author}</span>
                    </span>
                  </p>
                  {article.reviewer && (
                    <p className="m-0 flex items-start gap-2">
                      <BookOpen size={16} aria-hidden className="mt-0.5 shrink-0 text-primary" />
                      <span className="min-w-0 break-words">
                        Thẩm định: <span className="text-ink">{article.reviewer}</span>
                      </span>
                    </p>
                  )}
                  <p className="m-0 flex flex-wrap items-center gap-x-4 gap-y-1">
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarDays size={16} aria-hidden className="shrink-0 text-primary" />
                      Cập nhật {formatDate(article.updatedAt)}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock size={16} aria-hidden className="shrink-0 text-primary" />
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
      )}
    </main>
  )
}
