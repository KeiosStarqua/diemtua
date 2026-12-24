export const ARTICLE_KIND_IDS = ["research", "guidance", "experience"] as const;

export type ArticleKind = (typeof ARTICLE_KIND_IDS)[number];

export const ARTICLE_KINDS: Record<
  ArticleKind,
  { label: string; note: string }
> = {
  research: {
    label: "Nghiên cứu khoa học",
    note: "Tóm tắt từ nghiên cứu đã công bố; không phải lời khuyên điều trị cá nhân.",
  },
  guidance: {
    label: "Hướng dẫn chuyên môn",
    note: "Hướng dẫn thực hành phổ biến, nên trao đổi thêm với chuyên gia.",
  },
  experience: {
    label: "Trải nghiệm cá nhân",
    note: "Chia sẻ của một gia đình, không đại diện cho mọi trẻ.",
  },
};

export const KNOWLEDGE_CATEGORIES = [
  "Tìm hiểu ADHD",
  "Nghiên cứu khoa học",
  "Hướng dẫn phụ huynh",
  "Thư viện tài liệu",
] as const;

export type KnowledgeCategory = (typeof KNOWLEDGE_CATEGORIES)[number];

export type ArticleSection = {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
};

export type Article = {
  slug: string;
  kind: ArticleKind;
  category: KnowledgeCategory;
  title: string;
  summary: string;
  author: string;
  reviewer?: string;
  publishedAt: string;
  updatedAt: string;
  readMinutes: number;
  references: string[];
  sections: ArticleSection[];
};
