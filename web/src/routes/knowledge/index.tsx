import { createFileRoute, Link } from '@tanstack/react-router'
import { useMemo, useState } from 'react'
import { BookOpen, CalendarDays, Clock, UserRound } from 'lucide-react'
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
import { Card } from '../../components/ui/card'
import { Toggle } from '../../components/ui/toggle'

export const Route = createFileRoute('/knowledge/')({
  component: KnowledgeIndex,
})

const KIND_STYLES: Record<ArticleKind, string> = {
  research: 'border-info/30 bg-info/10 text-info',
  guidance: 'border-primary/30 bg-primary-soft text-primary-hover',
  experience: 'border-warning/30 bg-warning/10 text-warning',
}

function KnowledgeIndex() {
  const [category, setCategory] = useState<KnowledgeCategory | 'all'>('all')

  const articles = useMemo(
    () =>
      category === 'all'
        ? ARTICLES
        : ARTICLES.filter((article) => article.category === category),
    [category],
  )

  return (
    <main className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6">
      <header className="mb-6 max-w-3xl">
        <p className="m-0 mb-2 text-xs font-semibold tracking-wide text-primary uppercase">
          Kiến thức về đa dạng thần kinh
        </p>
        <h1 className="mt-0 mb-3 text-[32px] leading-tight font-semibold text-ink">
          Hiểu và đồng hành cùng trẻ có nhu cầu đặc biệt
        </h1>
        <p className="m-0 text-base text-ink-soft">
          Nội dung dễ hiểu, phân biệt rõ nghiên cứu khoa học, hướng dẫn chuyên môn và trải
          nghiệm cá nhân. Mỗi bài đều ghi tác giả, người thẩm định, ngày cập nhật và nguồn
          tham khảo.
        </p>
      </header>

      <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label="Lọc theo chủ đề">
        <Toggle
          variant="outline"
          pressed={category === 'all'}
          onPressedChange={() => setCategory('all')}
        >
          Tất cả
        </Toggle>
        {KNOWLEDGE_CATEGORIES.map((item) => (
          <Toggle
            key={item}
            variant="outline"
            pressed={category === item}
            onPressedChange={() => setCategory(item)}
          >
            {item}
          </Toggle>
        ))}
      </div>

      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        {(Object.keys(ARTICLE_KINDS) as ArticleKind[]).map((kind) => (
          <Card key={kind} className="p-4 text-sm">
            <Badge variant="outline" className={`mb-2 ${KIND_STYLES[kind]}`}>
              {ARTICLE_KINDS[kind].label}
            </Badge>
            <p className="m-0 text-ink-soft">{ARTICLE_KINDS[kind].note}</p>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {articles.map((article) => (
          <Card key={article.slug} role="article" className="p-5">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <Badge variant="outline" className={KIND_STYLES[article.kind]}>
                {ARTICLE_KINDS[article.kind].label}
              </Badge>
              <span className="text-xs font-medium text-ink-soft">{article.category}</span>
            </div>
            <h2 className="m-0 mb-2 text-xl leading-snug font-semibold text-ink">
              <Link
                to="/knowledge/$slug"
                params={{ slug: article.slug }}
                className="text-ink no-underline hover:text-primary"
              >
                {article.title}
              </Link>
            </h2>
            <p className="mt-0 mb-4 flex-1 text-sm leading-relaxed text-ink-soft">
              {article.summary}
            </p>
            <div className="mb-4 space-y-1 text-xs text-ink-soft">
              <p className="m-0 flex items-center gap-1.5">
                <UserRound size={14} aria-hidden />
                {article.author}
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
            <Button asChild variant="outline" className="self-start text-sm">
              <Link
                to="/knowledge/$slug"
                params={{ slug: article.slug }}
                className="no-underline"
              >
                Đọc bài viết
              </Link>
            </Button>
          </Card>
        ))}
      </div>
    </main>
  )
}
