import { createFileRoute, Link } from '@tanstack/react-router'
import { ArrowLeft, BookOpen, CalendarDays, Clock, UserRound } from 'lucide-react'
import { ARTICLE_KINDS, ARTICLES, type ArticleKind } from '../../data/knowledge'
import { formatDate } from '../../lib/geo'
import { Alert, AlertDescription } from '../../components/ui/alert'
import { Badge } from '../../components/ui/badge'
import { Button } from '../../components/ui/button'
import { Card } from '../../components/ui/card'
import { Separator } from '../../components/ui/separator'

export const Route = createFileRoute('/knowledge/$slug')({
  component: ArticleDetail,
})

const KIND_STYLES: Record<ArticleKind, string> = {
  research: 'border-info/30 bg-info/10 text-info',
  guidance: 'border-primary/30 bg-primary-soft text-primary-hover',
  experience: 'border-warning/30 bg-warning/10 text-warning',
}

function ArticleDetail() {
  const { slug } = Route.useParams()
  const article = ARTICLES.find((item) => item.slug === slug)

  if (!article) {
    return (
      <main className="mx-auto max-w-[720px] px-4 py-16 text-center">
        <h1 className="mb-3 text-2xl font-semibold text-ink">Không tìm thấy bài viết</h1>
        <p className="mb-6 text-ink-soft">
          Bài viết có thể đã được đổi tên hoặc đường dẫn không đúng.
        </p>
        <Button asChild>
          <Link to="/knowledge" className="no-underline">
            Quay lại thư viện kiến thức
          </Link>
        </Button>
      </main>
    )
  }

  return (
    <main className="mx-auto max-w-[820px] px-4 py-6 sm:px-6">
      <Link
        to="/knowledge"
        className="mb-4 inline-flex min-h-11 items-center gap-2 text-sm font-medium no-underline"
      >
        <ArrowLeft size={18} aria-hidden />
        Thư viện kiến thức ADHD
      </Link>

      <Card role="article" className="p-5 sm:p-8">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <Badge variant="outline" className={KIND_STYLES[article.kind]}>
            {ARTICLE_KINDS[article.kind].label}
          </Badge>
          <span className="text-xs font-medium text-ink-soft">{article.category}</span>
        </div>

        <h1 className="m-0 mb-3 text-[32px] leading-tight font-semibold text-ink">
          {article.title}
        </h1>
        <p className="mt-0 mb-4 text-base text-ink-soft">{article.summary}</p>

        <Card className="mb-5 border-line bg-background p-4 text-sm">
          <p className="m-0 mb-2 flex items-center gap-2 text-ink">
            <UserRound size={16} aria-hidden className="text-primary" />
            <span>
              Tác giả: <strong className="font-semibold">{article.author}</strong>
            </span>
          </p>
          {article.reviewer && (
            <p className="m-0 mb-2 flex items-center gap-2 text-ink">
              <BookOpen size={16} aria-hidden className="text-primary" />
              <span>
                Người thẩm định chuyên môn:{' '}
                <strong className="font-semibold">{article.reviewer}</strong>
              </span>
            </p>
          )}
          <p className="m-0 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-soft">
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays size={14} aria-hidden />
              Xuất bản {formatDate(article.publishedAt)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays size={14} aria-hidden />
              Cập nhật {formatDate(article.updatedAt)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock size={14} aria-hidden />
              {article.readMinutes} phút đọc
            </span>
          </p>
          <p className="m-0 mt-2 text-xs leading-relaxed text-ink-soft">
            {ARTICLE_KINDS[article.kind].note}
          </p>
        </Card>

        <div className="space-y-6">
          {article.sections.map((section) => (
            <section key={section.heading}>
              <h2 className="mt-0 mb-2 text-xl font-semibold text-ink">
                {section.heading}
              </h2>
              {section.paragraphs?.map((paragraph) => (
                <p key={paragraph} className="mt-0 mb-3 text-base leading-relaxed text-ink">
                  {paragraph}
                </p>
              ))}
              {section.bullets && (
                <ul className="mt-0 mb-3 list-disc space-y-2 pl-5 text-base leading-relaxed text-ink">
                  {section.bullets.map((bullet) => (
                    <li key={bullet}>{bullet}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>

        {article.references.length > 0 && (
          <>
            <Separator className="mt-8" />
            <section className="pt-5">
              <h2 className="mt-0 mb-2 text-xl font-semibold text-ink">Nguồn tham khảo</h2>
              <ol className="m-0 list-decimal space-y-2 pl-5 text-sm text-ink-soft">
                {article.references.map((reference) => (
                  <li key={reference}>{reference}</li>
                ))}
              </ol>
            </section>
          </>
        )}

        <Alert
          role="note"
          className="mt-6 border-transparent bg-primary-soft p-4 text-primary-hover"
        >
          <AlertDescription className="text-sm leading-relaxed text-primary-hover">
            Nội dung chỉ mang tính giáo dục và định hướng, không thay thế đánh giá
            hoặc tư vấn cá nhân từ chuyên gia y tế, tâm lý hay giáo dục.
          </AlertDescription>
        </Alert>
      </Card>
    </main>
  )
}
