import { createFileRoute, Link } from '@tanstack/react-router'
import { ArrowLeft, BookOpen, CalendarDays, Clock, Info, LoaderCircle, UserRound } from 'lucide-react'
import { ARTICLE_KINDS, type ArticleKind } from '@diemtua/core/lib/knowledge'
import { formatDate } from '@diemtua/core/lib/geo'
import { useApp } from '../../lib/store'
import { Button } from '../../components/ui/button'
import { Badge as ArcBadge, type BadgeColor } from '../../components/arc/badge/badge'
import { Breadcrumb } from '../../components/arc/breadcrumb/breadcrumb'
import { Accordion } from '../../components/arc/accordion/accordion'
import { ExpandableText } from '../../components/arc/expandable-text/expandable-text'
import { CtaSection } from '../../components/arc/blocks/cta-section/cta-section'

export const Route = createFileRoute('/knowledge/$slug')({
  component: ArticleDetail,
})

const KIND_COLOR: Record<ArticleKind, BadgeColor> = {
  research: 'sky',
  guidance: 'teal',
  experience: 'amber',
}

function ArticleDetail() {
  const { slug } = Route.useParams()
  const { articles, ready } = useApp()
  const article = articles.find((item) => item.slug === slug)

  if (!ready) {
    return (
      <main className="grid min-h-[50vh] place-items-center px-4">
        <p role="status" className="flex items-center gap-2 text-ink-soft">
          <LoaderCircle size={20} className="animate-spin" aria-hidden />
          Đang tải bài viết…
        </p>
      </main>
    )
  }

  if (!article) {
    return (
      <main className="mx-auto max-w-[640px] px-4 py-16 text-center sm:px-6">
        <h1 className="mt-0 mb-3 text-[28px] leading-tight font-semibold text-balance text-ink sm:text-[32px] sm:leading-[1.3]">
          Không tìm thấy bài viết
        </h1>
        <p className="mx-auto mt-0 mb-6 max-w-[46ch] text-base leading-relaxed text-pretty text-ink-soft">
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

  const kindLabel = ARTICLE_KINDS[article.kind].label

  return (
    <main>
      <div className="mx-auto max-w-[740px] px-4 py-6 sm:px-6 sm:py-8">
        <div className="mb-3">
          <Breadcrumb
            ariaLabel="Đường dẫn trang"
            items={[
              { label: 'Thư viện kiến thức', href: '/knowledge' },
              { label: article.title },
            ]}
          />
        </div>

        <Link
          to="/knowledge"
          className="group mb-4 inline-flex min-h-11 items-center gap-2 rounded-btn pr-2 text-sm font-medium text-primary no-underline underline-offset-4 hover:text-primary-hover hover:underline"
        >
          <ArrowLeft
            size={18}
            aria-hidden
            className="transition-transform group-hover:-translate-x-0.5 motion-reduce:transition-none"
          />
          Thư viện kiến thức
        </Link>

        <article className="overflow-hidden rounded-card border border-line bg-surface">
          <div className="px-5 py-6 sm:px-8 sm:py-9">
            <header>
              <div className="mb-3 flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
                <ArcBadge color={KIND_COLOR[article.kind]}>{kindLabel}</ArcBadge>
                {article.category !== kindLabel && (
                  <span className="text-sm font-medium text-ink-soft">{article.category}</span>
                )}
              </div>

              <h1 className="m-0 mb-3 text-[28px] leading-tight font-semibold text-balance break-words text-ink sm:text-[32px] sm:leading-[1.3]">
                {article.title}
              </h1>
              <ExpandableText
                lines={3}
                moreLabel="Đọc thêm tóm tắt"
                lessLabel="Thu gọn"
                className="max-w-[65ch]"
              >
                <p className="m-0 text-base leading-relaxed text-pretty text-ink-soft">
                  {article.summary}
                </p>
              </ExpandableText>

              <div className="mt-6 grid gap-2.5 text-sm">
                <p className="m-0 flex items-start gap-2">
                  <UserRound size={18} aria-hidden className="mt-0.5 shrink-0 text-primary" />
                  <span className="min-w-0 break-words text-ink-soft">
                    Tác giả:{' '}
                    <strong className="font-semibold text-ink">{article.author}</strong>
                  </span>
                </p>
                {article.reviewer && (
                  <p className="m-0 flex items-start gap-2">
                    <BookOpen size={18} aria-hidden className="mt-0.5 shrink-0 text-primary" />
                    <span className="min-w-0 break-words text-ink-soft">
                      Người thẩm định chuyên môn:{' '}
                      <strong className="font-semibold text-ink">{article.reviewer}</strong>
                    </span>
                  </p>
                )}
                <p className="m-0 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-ink-soft">
                  <span className="inline-flex flex-wrap items-center gap-1.5">
                    <CalendarDays size={16} aria-hidden className="shrink-0 text-primary" />
                    Xuất bản{' '}
                    <time dateTime={article.publishedAt}>{formatDate(article.publishedAt)}</time>
                  </span>
                  <span className="inline-flex flex-wrap items-center gap-1.5">
                    <CalendarDays size={16} aria-hidden className="shrink-0 text-primary" />
                    Cập nhật{' '}
                    <time dateTime={article.updatedAt}>{formatDate(article.updatedAt)}</time>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock size={16} aria-hidden className="shrink-0 text-primary" />
                    {article.readMinutes} phút đọc
                  </span>
                </p>
              </div>
            </header>

            <div className="-mx-5 mt-5 border-y border-line bg-background px-5 py-3 sm:-mx-8 sm:px-8">
              <p className="m-0 max-w-[68ch] text-sm leading-relaxed text-ink">
                <span className="font-semibold">{kindLabel}: </span>
                {ARTICLE_KINDS[article.kind].note}
              </p>
            </div>

            <div className="mt-8 space-y-8">
              {article.sections.map((section) => (
                <section key={section.heading}>
                  <h2 className="mt-0 mb-3 text-2xl leading-snug font-semibold text-balance text-ink">
                    {section.heading}
                  </h2>
                  {section.bullets && (
                    <ul className="m-0 mb-3 max-w-[68ch] list-disc space-y-2 pl-5 text-base leading-[1.7] text-ink marker:text-primary last:mb-0">
                      {section.bullets.map((bullet) => (
                        <li key={bullet} className="pl-1">
                          {bullet}
                        </li>
                      ))}
                    </ul>
                  )}
                  {section.paragraphs?.map((paragraph) => (
                    <p
                      key={paragraph}
                      className="mt-0 mb-3 max-w-[68ch] text-base leading-[1.7] text-ink last:mb-0"
                    >
                      {paragraph}
                    </p>
                  ))}
                </section>
              ))}
            </div>

            <div className="mt-10">
              <Accordion
                defaultOpen={0}
                items={[
                  {
                    title:
                      article.references.length > 0
                        ? `Nguồn tham khảo (${article.references.length})`
                        : 'Nguồn tham khảo',
                    content:
                      article.references.length > 0 ? (
                        <ol className="m-0 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-ink-soft marker:font-medium">
                          {article.references.map((reference) => (
                            <li key={reference} className="pl-1 break-words">
                              {reference}
                            </li>
                          ))}
                        </ol>
                      ) : (
                        <p className="m-0 text-sm leading-relaxed text-ink-soft">
                          Bài viết này không kèm nguồn tham khảo.
                        </p>
                      ),
                  },
                ]}
              />
            </div>
          </div>

          <aside
            role="note"
            aria-label="Lưu ý sử dụng thông tin"
            className="flex items-start gap-3 border-t border-line bg-primary-soft px-5 py-4 sm:px-8 sm:py-5"
          >
            <Info size={20} aria-hidden className="mt-0.5 shrink-0 text-primary-hover" />
            <p className="m-0 max-w-[68ch] text-sm leading-relaxed text-primary-hover">
              Nội dung chỉ mang tính giáo dục và định hướng, không thay thế đánh giá
              hoặc tư vấn cá nhân từ chuyên gia y tế, tâm lý hay giáo dục.
            </p>
          </aside>
        </article>
      </div>

      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <CtaSection
          variant="centered"
          title="Cùng xây dựng thư viện đáng tin cậy hơn"
          description="Bạn biết một cơ sở phù hợp hoặc phát hiện thông tin cần điều chỉnh? Gửi đề xuất hoặc báo cho quản trị viên kiểm tra."
          primaryAction={{
            label: 'Đề xuất cơ sở hoặc chia sẻ trải nghiệm',
            href: '/community',
          }}
          secondaryAction={{ label: 'Báo thông tin sai', href: '/community' }}
          note="Mọi đề xuất và báo cáo đều được quản trị viên kiểm tra trước khi xử lý."
          faces={[]}
        />
      </div>
    </main>
  )
}
