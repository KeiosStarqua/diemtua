import { createFileRoute, Link } from '@tanstack/react-router'
import { useMemo, useState } from 'react'
import { ArrowRight, BookOpen, CalendarDays, Clock, LoaderCircle, UserRound } from 'lucide-react'
import { cn } from 'cn'
import {
  ARTICLE_KINDS,
  KNOWLEDGE_CATEGORIES,
  type ArticleKind,
  type KnowledgeCategory,
} from '@diemtua/core/lib/knowledge'
import { formatDate } from '@diemtua/core/lib/geo'
import { useApp } from '../../lib/store'
import { Button } from '../../components/ui/button'
import { Badge as ArcBadge, type BadgeColor } from '../../components/arc/badge/badge'
import { ChipGroup } from '../../components/arc/chip-group/chip-group'
import { SearchField } from '../../components/arc/search-field/search-field'
import {
  FilterToolbar,
  type FilterChip,
} from '../../components/arc/filter-toolbar/filter-toolbar'
import { EmptyState } from '../../components/arc/empty-state/empty-state'
import { TextReveal } from '../../components/arc/text-reveal/text-reveal'
import { StatsBand } from '../../components/arc/blocks/stats-band/stats-band'
import type { Stat } from '../../components/arc/blocks/stats-band/stats-band-data'
import {
  FaqSection,
  type FaqItem,
} from '../../components/arc/blocks/faq-section/faq-section'

export const Route = createFileRoute('/knowledge/')({
  component: KnowledgeIndex,
})

const KIND_COLOR: Record<ArticleKind, BadgeColor> = {
  research: 'sky',
  guidance: 'teal',
  experience: 'amber',
}

const KIND_ORDER = Object.keys(ARTICLE_KINDS) as ArticleKind[]

const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Ba loại nội dung trong thư viện khác nhau thế nào?',
    answer:
      'Nghiên cứu khoa học tóm tắt từ nghiên cứu đã công bố và không phải lời khuyên điều trị cá nhân. Hướng dẫn chuyên môn trình bày hướng dẫn thực hành phổ biến, nên trao đổi thêm với chuyên gia. Trải nghiệm cá nhân là chia sẻ của một gia đình, không đại diện cho mọi trẻ.',
  },
  {
    question: 'Bài viết trên Đồng Hành có thay thế tư vấn chuyên gia không?',
    answer:
      'Không. Nội dung chỉ mang tính giáo dục và định hướng, không thay thế đánh giá hoặc tư vấn cá nhân từ chuyên gia y tế, tâm lý hay giáo dục.',
  },
  {
    question: 'Làm sao biết một bài viết đáng tin cậy để tham khảo?',
    answer:
      'Mỗi bài ghi rõ tác giả, người thẩm định chuyên môn (nếu có), ngày xuất bản, ngày cập nhật và nguồn tham khảo. Bạn nên xem loại nội dung để phân biệt bằng chứng nghiên cứu với hướng dẫn thực hành và trải nghiệm cá nhân.',
  },
  {
    question: 'Tôi có cần cung cấp hồ sơ sức khỏe của con để đọc thư viện không?',
    answer:
      'Không. Bạn có thể đọc thư viện mà không cần đăng nhập và không cần cung cấp thông tin sức khỏe hay hồ sơ chẩn đoán của con.',
  },
  {
    question: 'Làm sao để tìm hoặc lọc bài viết theo chủ đề?',
    answer:
      'Dùng ô tìm kiếm theo tiêu đề, tóm tắt, tác giả hoặc chủ đề; chọn chủ đề bằng các nút lọc; và xóa từng bộ lọc hoặc xóa tất cả khi cần.',
  },
]

function normalizeSearch(value: string) {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
}

function KnowledgeIndex() {
  const { articles: allArticles, ready } = useApp()
  const [category, setCategory] = useState<KnowledgeCategory | 'all'>('all')
  const [query, setQuery] = useState('')
  const trimmedQuery = query.trim()

  const categoryCounts = useMemo(
    () =>
      Object.fromEntries(
        KNOWLEDGE_CATEGORIES.map((item) => [
          item,
          allArticles.filter((article) => article.category === item).length,
        ]),
      ) as Record<KnowledgeCategory, number>,
    [allArticles],
  )

  const categoryOptions = useMemo(
    () => [
      { value: 'all', label: `Tất cả (${allArticles.length})` },
      ...KNOWLEDGE_CATEGORIES.map((item) => ({
        value: item,
        label: `${item} (${categoryCounts[item]})`,
      })),
    ],
    [allArticles.length, categoryCounts],
  )

  const libraryStats = useMemo<Stat[]>(
    () => [
      {
        value: allArticles.length,
        label: 'Bài viết trong thư viện',
        detail: 'Tất cả bài viết hiện có trong thư viện.',
      },
      {
        value: KNOWLEDGE_CATEGORIES.length,
        label: 'Chủ đề để lọc',
        detail: `${KNOWLEDGE_CATEGORIES.join(', ')}.`,
      },
      {
        value: KIND_ORDER.length,
        label: 'Loại nội dung được phân biệt',
        detail: `${KIND_ORDER.map((kind) => ARTICLE_KINDS[kind].label).join(', ')}.`,
      },
    ],
    [allArticles.length],
  )

  const activeFilters = useMemo<FilterChip[]>(() => {
    const filters: FilterChip[] = []
    if (category !== 'all') {
      filters.push({ id: 'category', label: 'Chủ đề', value: category })
    }
    if (trimmedQuery) {
      filters.push({ id: 'search', label: 'Từ khóa', value: trimmedQuery })
    }
    return filters
  }, [category, trimmedQuery])

  const articles = useMemo(() => {
    const needle = normalizeSearch(trimmedQuery)
    const filtered = allArticles.filter((article) => {
      if (category !== 'all' && article.category !== category) return false
      if (!needle) return true
      const haystack = normalizeSearch(
        [
          article.title,
          article.summary,
          article.author,
          article.category,
          ARTICLE_KINDS[article.kind].label,
        ].join(' '),
      )
      return haystack.includes(needle)
    })
    return [...filtered].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
  }, [allArticles, category, trimmedQuery])

  const showFeatured = category === 'all' && !trimmedQuery

  if (!ready) {
    return (
      <main className="mx-auto grid min-h-[50vh] max-w-[1200px] place-items-center px-4">
        <p role="status" className="flex items-center gap-2 text-ink-soft">
          <LoaderCircle size={20} className="animate-spin" aria-hidden />
          Đang tải thư viện kiến thức…
        </p>
      </main>
    )
  }

  function clearFilters() {
    setCategory('all')
    setQuery('')
  }

  function removeFilter(id: string) {
    if (id === 'category') setCategory('all')
    else if (id === 'search') setQuery('')
  }

  return (
    <main>
      <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6">
        <header className="mb-8 grid gap-6 border-b border-line pb-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:items-start lg:gap-10">
          <div className="max-w-[640px]">
            <div className="mb-3">
              <TextReveal
                as="h1"
                text="Hiểu và đồng hành cùng trẻ có nhu cầu đặc biệt"
                className="text-[28px] leading-tight font-semibold text-balance text-ink sm:text-[32px] sm:leading-[1.3]"
              />
            </div>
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
                    <ArcBadge color={KIND_COLOR[kind]}>{ARTICLE_KINDS[kind].label}</ArcBadge>
                  </dt>
                  <dd className="m-0 text-sm leading-relaxed text-ink-soft">
                    {ARTICLE_KINDS[kind].note}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        </header>

        <section aria-label="Tìm kiếm và lọc bài viết" className="mb-5 space-y-3">
          <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(260px,340px)] lg:items-end">
            <div className="min-w-0">
              <ChipGroup
                label="Lọc theo chủ đề"
                options={categoryOptions}
                value={[category]}
                multiple={false}
                onValueChange={(next) => {
                  const selected = next[0]
                  const match = KNOWLEDGE_CATEGORIES.find((item) => item === selected)
                  setCategory(match ?? 'all')
                }}
              />
            </div>
            <SearchField
              label="Tìm trong thư viện"
              placeholder="Tiêu đề, tóm tắt, tác giả hoặc chủ đề"
              value={query}
              onValueChange={setQuery}
              autoComplete="off"
            />
          </div>

          {activeFilters.length > 0 && (
            <FilterToolbar
              label="Bộ lọc đang áp dụng"
              filters={activeFilters}
              onRemove={removeFilter}
              onClearAll={clearFilters}
            />
          )}
        </section>

        <p className="mt-0 mb-4 text-sm text-ink-soft" aria-live="polite" aria-atomic="true">
          {articles.length} bài viết
        </p>

        {articles.length === 0 ? (
          <EmptyState
            label="Không có bài viết phù hợp"
            title="Không tìm thấy bài viết phù hợp"
            description="Thử từ khóa khác hoặc xóa bộ lọc để xem toàn bộ thư viện kiến thức."
            action={
              <Button variant="outline" onClick={clearFilters}>
                Xóa bộ lọc
              </Button>
            }
            className="rounded-card border border-line bg-surface"
          />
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
                    <ArcBadge color={KIND_COLOR[article.kind]}>{kindLabel}</ArcBadge>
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
      </div>

      <StatsBand
        title="Thư viện kiến thức hiện có"
        description="Số liệu được tính trực tiếp từ các bài viết trong thư viện, không phải chỉ số đánh giá chất lượng."
        stats={libraryStats}
        layout="divided"
        locale="vi-VN"
      />

      <FaqSection
        variant="accordion"
        title="Câu hỏi thường gặp về thư viện"
        description="Cách phân biệt các loại nội dung và sử dụng thông tin an toàn cho gia đình."
        items={FAQ_ITEMS}
        contact={null}
      />
    </main>
  )
}
