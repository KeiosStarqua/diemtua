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
          Kiến thức ADHD
        </p>
        <h1 className="mt-0 mb-3 text-[32px] leading-tight font-semibold text-ink">
          Hiểu và đồng hành cùng trẻ ADHD
        </h1>
        <p className="m-0 text-base text-ink-soft">
          Nội dung dễ hiểu, phân biệt rõ nghiên cứu khoa học, hướng dẫn chuyên môn và trải
          nghiệm cá nhân. Mỗi bài đều ghi tác giả, người thẩm định, ngày cập nhật và nguồn
          tham khảo.
        </p>
      </header>

      <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label="Lọc theo chủ đề">
        <button
          type="button"
          className="chip"
          aria-pressed={category === 'all'}
          onClick={() => setCategory('all')}
        >
          Tất cả
        </button>
        {KNOWLEDGE_CATEGORIES.map((item) => (
          <button
            key={item}
            type="button"
            className="chip"
            aria-pressed={category === item}
            onClick={() => setCategory(item)}
          >
            {item}
          </button>
        ))}
      </div>

      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        {(Object.keys(ARTICLE_KINDS) as ArticleKind[]).map((kind) => (
          <div key={kind} className="card p-4 text-sm">
            <span
              className={`mb-2 inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${KIND_STYLES[kind]}`}
            >
              {ARTICLE_KINDS[kind].label}
            </span>
            <p className="m-0 text-ink-soft">{ARTICLE_KINDS[kind].note}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {articles.map((article) => (
          <article key={article.slug} className="card flex flex-col p-5">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold ${KIND_STYLES[article.kind]}`}
              >
                {ARTICLE_KINDS[article.kind].label}
              </span>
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
            <Link
              to="/knowledge/$slug"
              params={{ slug: article.slug }}
              className="btn btn-secondary self-start text-sm"
            >
              Đọc bài viết
            </Link>
          </article>
        ))}
      </div>
    </main>
  )
}
