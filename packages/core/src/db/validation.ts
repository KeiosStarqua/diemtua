import { z } from "zod";

import { ARTICLE_KIND_IDS, KNOWLEDGE_CATEGORIES } from "../lib/knowledge";

const locationId = z.string().trim().min(1, "Thiếu mã địa điểm.").max(100);
const categories = z
  .array(z.enum(["medical", "assessment", "special"]))
  .min(1, "Vui lòng chọn ít nhất một loại hình.")
  .max(3);

export const verificationStatusSchema = z.enum(["verified", "unverified", "outdated"]);
export const contributionStatusSchema = z.enum(["approved", "rejected"]);
export const userRoleSchema = z.enum(["parent", "admin"]);

const userEmail = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, "Vui lòng nhập email.")
  .max(254, "Email quá dài.")
  .email("Email không hợp lệ.");
const userPassword = z
  .string()
  .min(8, "Mật khẩu cần ít nhất 8 ký tự.")
  .max(128, "Mật khẩu quá dài.");
const userName = z
  .string()
  .trim()
  .min(1, "Vui lòng nhập họ tên.")
  .max(200, "Họ tên quá dài.");

export const createUserSchema = z.object({
  name: userName,
  email: userEmail,
  password: userPassword,
  role: userRoleSchema,
});

export const updateUserSchema = z.object({
  userId: z.string().trim().min(1, "Thiếu mã người dùng."),
  name: userName,
  email: userEmail,
  role: userRoleSchema,
  password: z.union([userPassword, z.literal("")]).optional(),
});

export const deleteUserSchema = z.object({
  userId: z.string().trim().min(1, "Thiếu mã người dùng."),
});

export const setUserRoleSchema = z.object({
  userId: z.string().trim().min(1, "Thiếu mã người dùng."),
  role: userRoleSchema,
});

export const toggleSavedSchema = z.object({
  locationId,
});

export const createReviewSchema = z.object({
  locationId,
  text: z
    .string()
    .trim()
    .min(10, "Chia sẻ tối thiểu 10 ký tự.")
    .max(3000, "Chia sẻ quá dài."),
  anonymous: z.boolean(),
  metrics: z.object({
    quality: z.number().int().min(1).max(5),
    communication: z.number().int().min(1).max(5),
    environment: z.number().int().min(1).max(5),
    transparency: z.number().int().min(1).max(5),
  }),
});

export const createContributionSchema = z.object({
  name: z.string().trim().min(1, "Vui lòng nhập tên cơ sở.").max(200),
  categories,
  address: z.string().trim().min(1, "Vui lòng nhập địa chỉ.").max(300),
  lat: z.number().min(-90).max(90).nullable(),
  lng: z.number().min(-180).max(180).nullable(),
  phone: z.string().trim().min(1, "Vui lòng nhập số điện thoại.").max(50),
  services: z.string().trim().max(1000),
  source: z.string().trim().min(1, "Vui lòng cho biết nguồn thông tin.").max(1000),
});

export const moderateContributionSchema = z.object({
  id: z.string().trim().min(1),
  status: contributionStatusSchema,
});

export const createReportSchema = z.object({
  locationId,
  locationName: z.string().trim().min(1).max(200),
  reason: z.string().trim().min(1).max(200),
  details: z.string().trim().max(2000),
});

export const setVerificationSchema = z.object({
  locationId,
  status: verificationStatusSchema,
});

const articleSlug = z
  .string()
  .trim()
  .min(1, "Thiếu đường dẫn bài viết.")
  .max(100, "Đường dẫn bài viết quá dài.")
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Đường dẫn chỉ gồm chữ thường, số và dấu gạch nối.",
  );
const articleDate = z
  .string()
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Ngày cần có dạng YYYY-MM-DD.");

const articleSectionSchema = z.object({
  heading: z.string().trim().min(1, "Mục cần có tiêu đề.").max(200),
  paragraphs: z.array(z.string().trim().min(1).max(5000)).max(50).optional(),
  bullets: z.array(z.string().trim().min(1).max(1000)).max(50).optional(),
});

export const saveArticleSchema = z.object({
  slug: articleSlug,
  kind: z.enum(ARTICLE_KIND_IDS, "Loại nội dung không hợp lệ."),
  category: z.enum(KNOWLEDGE_CATEGORIES, "Chủ đề không hợp lệ."),
  title: z.string().trim().min(1, "Vui lòng nhập tiêu đề.").max(200),
  summary: z.string().trim().min(1, "Vui lòng nhập tóm tắt.").max(1000),
  author: z.string().trim().min(1, "Vui lòng nhập tác giả.").max(200),
  reviewer: z.string().trim().max(200).optional(),
  publishedAt: articleDate,
  updatedAt: articleDate,
  readMinutes: z.number().int().min(1, "Thời gian đọc tối thiểu 1 phút.").max(120),
  references: z.array(z.string().trim().min(1).max(500)).max(50),
  sections: z.array(articleSectionSchema).min(1, "Bài viết cần ít nhất một mục.").max(50),
});

export const deleteArticleSchema = z.object({
  slug: articleSlug,
});
