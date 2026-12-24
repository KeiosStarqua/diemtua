import { z } from "zod";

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
