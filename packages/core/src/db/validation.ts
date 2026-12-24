import { z } from "zod";

import { ARTICLE_KIND_IDS, KNOWLEDGE_CATEGORIES } from "../lib/knowledge";
import {
  USERNAME_MAX_LENGTH,
  USERNAME_MIN_LENGTH,
  USERNAME_PATTERN,
} from "../lib/username";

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
const username = z
  .string()
  .trim()
  .min(USERNAME_MIN_LENGTH, `Tên đăng nhập cần ít nhất ${USERNAME_MIN_LENGTH} ký tự.`)
  .max(USERNAME_MAX_LENGTH, `Tên đăng nhập tối đa ${USERNAME_MAX_LENGTH} ký tự.`)
  .regex(USERNAME_PATTERN, "Tên đăng nhập chỉ gồm chữ, số, dấu chấm hoặc gạch dưới.")
  .toLowerCase();
const emptyToUndefined = (value: unknown) =>
  typeof value === "string" && value.trim() === "" ? undefined : value;
const optionalEmail = z.preprocess(emptyToUndefined, userEmail.optional());
const optionalUsername = z.preprocess(emptyToUndefined, username.optional());

export const createUserSchema = z
  .object({
    name: userName,
    username: optionalUsername,
    email: optionalEmail,
    password: userPassword,
    role: userRoleSchema,
  })
  .refine((value) => Boolean(value.email || value.username), {
    message: "Vui lòng nhập email hoặc tên đăng nhập.",
    path: ["email"],
  });

export const updateUserSchema = z
  .object({
    userId: z.string().trim().min(1, "Thiếu mã người dùng."),
    name: userName,
    username: optionalUsername,
    email: optionalEmail,
    role: userRoleSchema,
    password: z.union([userPassword, z.literal("")]).optional(),
  })
  .refine((value) => Boolean(value.email || value.username), {
    message: "Vui lòng nhập email hoặc tên đăng nhập.",
    path: ["email"],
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

const locationSlug = z
  .string()
  .trim()
  .min(1, "Thiếu mã địa điểm.")
  .max(100, "Mã địa điểm quá dài.")
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Mã địa điểm chỉ gồm chữ thường, số và dấu gạch nối.",
  );
const locationDate = z
  .string()
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Ngày cần có dạng YYYY-MM-DD.");
const requiredText = (label: string, max = 200) =>
  z.string().trim().min(1, `Vui lòng nhập ${label}.`).max(max);

export const saveLocationSchema = z
  .object({
    id: locationSlug,
    name: requiredText("tên cơ sở"),
    categories,
    address: requiredText("địa chỉ", 300),
    district: requiredText("quận/huyện", 100),
    lat: z.number().min(-90, "Vĩ độ không hợp lệ.").max(90, "Vĩ độ không hợp lệ."),
    lng: z.number().min(-180, "Kinh độ không hợp lệ.").max(180, "Kinh độ không hợp lệ."),
    phone: requiredText("số điện thoại", 50),
    website: z
      .union([z.string().trim().url("Website không hợp lệ.").max(500), z.literal("")])
      .optional(),
    hours: requiredText("giờ làm việc"),
    ageMin: z.number().int().min(0, "Độ tuổi không hợp lệ.").max(99, "Độ tuổi không hợp lệ."),
    ageMax: z.number().int().min(0, "Độ tuổi không hợp lệ.").max(99, "Độ tuổi không hợp lệ."),
    ageLabel: requiredText("nhãn độ tuổi", 100),
    verification: verificationStatusSchema,
    verifiedAt: locationDate,
    source: requiredText("nguồn thông tin", 1000),
    price: requiredText("giá dịch vụ", 1000),
    description: requiredText("mô tả", 5000),
    services: z
      .array(requiredText("dịch vụ"))
      .min(1, "Vui lòng nhập ít nhất một dịch vụ.")
      .max(50),
    supportNeeds: z.array(requiredText("nhu cầu hỗ trợ")).max(50),
    professionals: z
      .array(
        z.object({
          name: requiredText("tên chuyên gia"),
          role: requiredText("vai trò chuyên gia"),
          note: z.string().trim().max(500).optional(),
        }),
      )
      .max(50),
  })
  .refine((value) => value.ageMin <= value.ageMax, {
    message: "Độ tuổi tối thiểu không thể lớn hơn độ tuổi tối đa.",
    path: ["ageMin"],
  });

export const deleteLocationSchema = z.object({
  id: locationSlug,
});
