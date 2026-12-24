import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { BookOpen, CircleNotch, PencilSimple, Plus, Trash } from "@phosphor-icons/react";
import {
  ARTICLE_KIND_IDS,
  ARTICLE_KINDS,
  KNOWLEDGE_CATEGORIES,
  type Article,
  type ArticleKind,
  type KnowledgeCategory,
} from "@diemtua/core/lib/knowledge";
import { useAdmin } from "../lib/admin-context";
import { deleteArticle, saveArticle } from "../lib/api";
import {
  DANGER_BTN,
  INPUT_CLS,
  Panel,
  PRIMARY_BTN,
  SECONDARY_BTN,
  errorMessage,
} from "../lib/ui";

export const Route = createFileRoute("/_admin/knowledge")({
  head: () => ({
    meta: [{ title: "Thư viện kiến thức · Quản trị Đồng Hành" }],
  }),
  component: KnowledgePage,
});

type SectionDraft = { heading: string; paragraphs: string; bullets: string };

type ArticleDraft = {
  slug: string;
  kind: ArticleKind;
  category: KnowledgeCategory;
  title: string;
  summary: string;
  author: string;
  reviewer: string;
  publishedAt: string;
  updatedAt: string;
  readMinutes: string;
  references: string;
  sections: SectionDraft[];
};

const EMPTY_SECTION: SectionDraft = { heading: "", paragraphs: "", bullets: "" };

function today() {
  return new Date().toISOString().slice(0, 10);
}

function emptyDraft(): ArticleDraft {
  const date = today();
  return {
    slug: "",
    kind: "guidance",
    category: "Tìm hiểu ADHD",
    title: "",
    summary: "",
    author: "Nhóm biên tập Đồng Hành",
    reviewer: "",
    publishedAt: date,
    updatedAt: date,
    readMinutes: "5",
    references: "",
    sections: [{ ...EMPTY_SECTION }],
  };
}

function toDraft(article: Article): ArticleDraft {
  return {
    slug: article.slug,
    kind: article.kind,
    category: article.category,
    title: article.title,
    summary: article.summary,
    author: article.author,
    reviewer: article.reviewer ?? "",
    publishedAt: article.publishedAt,
    updatedAt: article.updatedAt,
    readMinutes: String(article.readMinutes),
    references: article.references.join("\n"),
    sections: article.sections.map((section) => ({
      heading: section.heading,
      paragraphs: (section.paragraphs ?? []).join("\n"),
      bullets: (section.bullets ?? []).join("\n"),
    })),
  };
}

function lines(value: string) {
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

function optionalLines(value: string) {
  const items = lines(value);
  return items.length > 0 ? items : undefined;
}

function toArticle(draft: ArticleDraft): Article {
  return {
    slug: draft.slug.trim(),
    kind: draft.kind,
    category: draft.category,
    title: draft.title.trim(),
    summary: draft.summary.trim(),
    author: draft.author.trim(),
    reviewer: draft.reviewer.trim() || undefined,
    publishedAt: draft.publishedAt,
    updatedAt: draft.updatedAt,
    readMinutes: Number(draft.readMinutes),
    references: lines(draft.references),
    sections: draft.sections.map((section) => ({
      heading: section.heading.trim(),
      paragraphs: optionalLines(section.paragraphs),
      bullets: optionalLines(section.bullets),
    })),
  };
}

const FIELD_LABEL = "mb-1.5 block text-sm font-medium text-ink";

function KnowledgePage() {
  const { state, refresh, setFeedback } = useAdmin();
  const [draft, setDraft] = useState<ArticleDraft | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  function update<K extends keyof ArticleDraft>(key: K, value: ArticleDraft[K]) {
    setDraft((current) => (current ? { ...current, [key]: value } : current));
  }

  function updateSection(index: number, patch: Partial<SectionDraft>) {
    setDraft((current) =>
      current
        ? {
            ...current,
            sections: current.sections.map((section, i) =>
              i === index ? { ...section, ...patch } : section,
            ),
          }
        : current,
    );
  }

  function removeSection(index: number) {
    setDraft((current) =>
      current
        ? { ...current, sections: current.sections.filter((_, i) => i !== index) }
        : current,
    );
  }

  function addSection() {
    setDraft((current) =>
      current ? { ...current, sections: [...current.sections, { ...EMPTY_SECTION }] } : current,
    );
  }

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft || saving) return;
    setSaving(true);
    setFeedback(null);
    try {
      const article = toArticle(draft);
      await saveArticle(article);
      await refresh();
      setFeedback({
        tone: "success",
        message: isNew
          ? `Đã tạo bài viết “${article.title}”.`
          : `Đã cập nhật bài viết “${article.title}”.`,
      });
      setDraft(null);
    } catch (error) {
      setFeedback({
        tone: "error",
        message: errorMessage(error, "Không lưu được bài viết. Vui lòng thử lại."),
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(article: Article) {
    if (deleting) return;
    setDeleting(article.slug);
    setFeedback(null);
    try {
      await deleteArticle(article.slug);
      await refresh();
      setFeedback({
        tone: "success",
        message: `Đã xóa bài viết “${article.title}”.`,
      });
      setConfirmDelete(null);
      if (draft?.slug === article.slug) setDraft(null);
    } catch (error) {
      setFeedback({
        tone: "error",
        message: errorMessage(error, "Không xóa được bài viết. Vui lòng thử lại."),
      });
    } finally {
      setDeleting(null);
    }
  }

  return (
    <Panel
      id="knowledge"
      title="Thư viện kiến thức"
      icon={BookOpen}
      count={state.articles.length}
      description="Bài viết hiển thị trên trang Kiến thức của ứng dụng web. Nội dung được lưu trong cơ sở dữ liệu dùng chung và công khai ngay sau khi lưu."
    >
      {draft ? (
        <form onSubmit={handleSave} className="space-y-5" aria-busy={saving}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="m-0 text-lg font-semibold text-ink">
              {isNew ? "Bài viết mới" : `Sửa bài viết: ${draft.title || draft.slug}`}
            </h2>
            <button
              type="button"
              className={SECONDARY_BTN}
              onClick={() => setDraft(null)}
              disabled={saving}
            >
              Hủy
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="article-slug" className={FIELD_LABEL}>
                Đường dẫn (slug)
              </label>
              <input
                id="article-slug"
                className={INPUT_CLS}
                value={draft.slug}
                onChange={(event) => update("slug", event.target.value)}
                readOnly={!isNew}
                required
                placeholder="vi-du-bai-viet"
              />
            </div>
            <div>
              <label htmlFor="article-read-minutes" className={FIELD_LABEL}>
                Số phút đọc
              </label>
              <input
                id="article-read-minutes"
                type="number"
                min={1}
                max={120}
                className={INPUT_CLS}
                value={draft.readMinutes}
                onChange={(event) => update("readMinutes", event.target.value)}
                required
              />
            </div>
            <div>
              <label htmlFor="article-kind" className={FIELD_LABEL}>
                Loại nội dung
              </label>
              <select
                id="article-kind"
                className={INPUT_CLS}
                value={draft.kind}
                onChange={(event) => update("kind", event.target.value as ArticleKind)}
              >
                {ARTICLE_KIND_IDS.map((kind) => (
                  <option key={kind} value={kind}>
                    {ARTICLE_KINDS[kind].label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="article-category" className={FIELD_LABEL}>
                Chủ đề
              </label>
              <select
                id="article-category"
                className={INPUT_CLS}
                value={draft.category}
                onChange={(event) =>
                  update("category", event.target.value as KnowledgeCategory)
                }
              >
                {KNOWLEDGE_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="article-title" className={FIELD_LABEL}>
                Tiêu đề
              </label>
              <input
                id="article-title"
                className={INPUT_CLS}
                value={draft.title}
                onChange={(event) => update("title", event.target.value)}
                required
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="article-summary" className={FIELD_LABEL}>
                Tóm tắt
              </label>
              <textarea
                id="article-summary"
                className={`${INPUT_CLS} min-h-24 py-2`}
                value={draft.summary}
                onChange={(event) => update("summary", event.target.value)}
                required
              />
            </div>
            <div>
              <label htmlFor="article-author" className={FIELD_LABEL}>
                Tác giả
              </label>
              <input
                id="article-author"
                className={INPUT_CLS}
                value={draft.author}
                onChange={(event) => update("author", event.target.value)}
                required
              />
            </div>
            <div>
              <label htmlFor="article-reviewer" className={FIELD_LABEL}>
                Người thẩm định chuyên môn (nếu có)
              </label>
              <input
                id="article-reviewer"
                className={INPUT_CLS}
                value={draft.reviewer}
                onChange={(event) => update("reviewer", event.target.value)}
              />
            </div>
            <div>
              <label htmlFor="article-published" className={FIELD_LABEL}>
                Ngày xuất bản
              </label>
              <input
                id="article-published"
                type="date"
                className={INPUT_CLS}
                value={draft.publishedAt}
                onChange={(event) => update("publishedAt", event.target.value)}
                required
              />
            </div>
            <div>
              <label htmlFor="article-updated" className={FIELD_LABEL}>
                Ngày cập nhật
              </label>
              <input
                id="article-updated"
                type="date"
                className={INPUT_CLS}
                value={draft.updatedAt}
                onChange={(event) => update("updatedAt", event.target.value)}
                required
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="article-references" className={FIELD_LABEL}>
                Nguồn tham khảo (mỗi dòng một nguồn)
              </label>
              <textarea
                id="article-references"
                className={`${INPUT_CLS} min-h-24 py-2`}
                value={draft.references}
                onChange={(event) => update("references", event.target.value)}
              />
            </div>
          </div>

          <fieldset className="m-0 rounded-btn border border-line p-4">
            <legend className="px-1 text-sm font-semibold text-ink">Nội dung bài viết</legend>
            <div className="space-y-4">
              {draft.sections.map((section, index) => (
                <div key={index} className="rounded-btn border border-line bg-surface-muted/40 p-3">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="text-sm font-medium text-ink">Mục {index + 1}</span>
                    {draft.sections.length > 1 && (
                      <button
                        type="button"
                        className={DANGER_BTN}
                        onClick={() => removeSection(index)}
                        aria-label={`Xóa mục ${index + 1}`}
                      >
                        <Trash size={16} aria-hidden />
                        Xóa mục
                      </button>
                    )}
                  </div>
                  <label htmlFor={`section-heading-${index}`} className={FIELD_LABEL}>
                    Tiêu đề mục
                  </label>
                  <input
                    id={`section-heading-${index}`}
                    className={INPUT_CLS}
                    value={section.heading}
                    onChange={(event) => updateSection(index, { heading: event.target.value })}
                    required
                  />
                  <label htmlFor={`section-paragraphs-${index}`} className={`${FIELD_LABEL} mt-3`}>
                    Đoạn văn (mỗi dòng một đoạn)
                  </label>
                  <textarea
                    id={`section-paragraphs-${index}`}
                    className={`${INPUT_CLS} min-h-24 py-2`}
                    value={section.paragraphs}
                    onChange={(event) =>
                      updateSection(index, { paragraphs: event.target.value })
                    }
                  />
                  <label htmlFor={`section-bullets-${index}`} className={`${FIELD_LABEL} mt-3`}>
                    Gạch đầu dòng (mỗi dòng một ý)
                  </label>
                  <textarea
                    id={`section-bullets-${index}`}
                    className={`${INPUT_CLS} min-h-20 py-2`}
                    value={section.bullets}
                    onChange={(event) => updateSection(index, { bullets: event.target.value })}
                  />
                </div>
              ))}
            </div>
            <button type="button" className={`${SECONDARY_BTN} mt-3`} onClick={addSection}>
              <Plus size={16} aria-hidden />
              Thêm mục
            </button>
          </fieldset>

          <div className="flex flex-wrap gap-2">
            <button type="submit" className={PRIMARY_BTN} disabled={saving}>
              {saving && <CircleNotch size={16} className="animate-spin" aria-hidden />}
              {saving ? "Đang lưu…" : "Lưu bài viết"}
            </button>
            <button
              type="button"
              className={SECONDARY_BTN}
              onClick={() => setDraft(null)}
              disabled={saving}
            >
              Hủy
            </button>
          </div>
        </form>
      ) : (
        <>
          <div className="mb-4">
            <button
              type="button"
              className={PRIMARY_BTN}
              onClick={() => {
                setDraft(emptyDraft());
                setIsNew(true);
                setFeedback(null);
              }}
            >
              <Plus size={16} aria-hidden />
              Thêm bài viết
            </button>
          </div>
          {state.articles.length === 0 ? (
            <p className="m-0 text-sm text-ink-soft">Chưa có bài viết nào.</p>
          ) : (
            <ul className="m-0 list-none divide-y divide-line rounded-btn border border-line p-0">
              {state.articles.map((article) => (
                <li key={article.slug} className="p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1 basis-60">
                      <h2 className="m-0 text-base font-semibold break-words text-ink">
                        {article.title}
                      </h2>
                      <p className="m-0 mt-1 text-sm break-words text-ink-soft">
                        {ARTICLE_KINDS[article.kind].label} · {article.category} · Cập nhật{" "}
                        {article.updatedAt}
                      </p>
                      <p className="m-0 text-xs break-all text-ink-muted">/knowledge/{article.slug}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {confirmDelete === article.slug ? (
                        <>
                          <span className="text-sm text-ink-soft">Xóa bài viết?</span>
                          <button
                            type="button"
                            className={DANGER_BTN}
                            onClick={() => void handleDelete(article)}
                            disabled={deleting !== null}
                          >
                            {deleting === article.slug && (
                              <CircleNotch size={16} className="animate-spin" aria-hidden />
                            )}
                            Xác nhận xóa
                          </button>
                          <button
                            type="button"
                            className={SECONDARY_BTN}
                            onClick={() => setConfirmDelete(null)}
                            disabled={deleting !== null}
                          >
                            Giữ lại
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            className={SECONDARY_BTN}
                            onClick={() => {
                              setDraft(toDraft(article));
                              setIsNew(false);
                              setFeedback(null);
                            }}
                          >
                            <PencilSimple size={16} aria-hidden />
                            Sửa
                          </button>
                          <button
                            type="button"
                            className={DANGER_BTN}
                            onClick={() => setConfirmDelete(article.slug)}
                          >
                            <Trash size={16} aria-hidden />
                            Xóa
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </Panel>
  );
}
