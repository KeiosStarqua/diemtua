import { describe, expect, it } from "vitest";

import {
  createContributionSchema,
  createReportSchema,
  createReviewSchema,
  createUserSchema,
  deleteArticleSchema,
  deleteUserSchema,
  saveArticleSchema,
  saveLocationSchema,
  setUserRoleSchema,
  setVerificationSchema,
  updateUserSchema,
} from "./validation";
import { placeholderEmail, publicEmail } from "../lib/username";

describe("database input validation", () => {
  it("accepts a valid review and rejects out-of-range scores", () => {
    const valid = {
      locationId: "anh-duong",
      text: "Chia sẻ trải nghiệm đủ dài cho phần kiểm duyệt.",
      anonymous: false,
      metrics: {
        quality: 5,
        communication: 4,
        environment: 4,
        transparency: 3,
      },
    };
    expect(createReviewSchema.safeParse(valid).success).toBe(true);
    expect(
      createReviewSchema.safeParse({
        ...valid,
        metrics: { ...valid.metrics, quality: 6 },
      }).success,
    ).toBe(false);
  });

  it("validates contributions, reports and verification updates", () => {
    expect(
      createContributionSchema.safeParse({
        name: "Trung tâm mới",
        categories: ["medical"],
        address: "1 Đường A",
        lat: 10.77,
        lng: 106.7,
        phone: "028 1234 5678",
        services: "Lượng giá",
        source: "Website",
      }).success,
    ).toBe(true);

    expect(
      createReportSchema.safeParse({
        locationId: "anh-duong",
        locationName: "Trung tâm Ánh Dương",
        reason: "Thông tin liên hệ sai",
        details: "",
      }).success,
    ).toBe(true);

    expect(
      setVerificationSchema.safeParse({
        locationId: "anh-duong",
        status: "outdated",
      }).success,
    ).toBe(true);
    expect(
      setVerificationSchema.safeParse({
        locationId: "anh-duong",
        status: "unknown",
      }).success,
    ).toBe(false);

    expect(
      setUserRoleSchema.safeParse({ userId: "user-1", role: "admin" }).success,
    ).toBe(true);
    expect(
      setUserRoleSchema.safeParse({ userId: "user-1", role: "owner" }).success,
    ).toBe(false);
  });

  it("validates user create, update and delete payloads", () => {
    const validCreate = {
      name: "Phụ huynh Mới",
      email: "  Parent@Example.com ",
      password: "matkhau123",
      role: "parent",
    };
    const created = createUserSchema.safeParse(validCreate);
    expect(created.success).toBe(true);
    expect(created.success && created.data.email).toBe("parent@example.com");
    expect(createUserSchema.safeParse({ ...validCreate, password: "ngan" }).success).toBe(false);
    expect(createUserSchema.safeParse({ ...validCreate, email: "khong-phai-email" }).success).toBe(false);
    expect(createUserSchema.safeParse({ ...validCreate, role: "owner" }).success).toBe(false);

    const usernameOnly = createUserSchema.safeParse({
      ...validCreate,
      email: "",
      username: "  Parent_01 ",
    });
    expect(usernameOnly.success).toBe(true);
    expect(usernameOnly.success && usernameOnly.data.username).toBe("parent_01");
    expect(usernameOnly.success && usernameOnly.data.email).toBeUndefined();
    expect(
      createUserSchema.safeParse({ ...validCreate, email: "", username: "" }).success,
    ).toBe(false);
    expect(
      createUserSchema.safeParse({ ...validCreate, email: "", username: "ab" }).success,
    ).toBe(false);
    expect(
      createUserSchema.safeParse({ ...validCreate, email: "", username: "tên có dấu" })
        .success,
    ).toBe(false);

    expect(placeholderEmail("Parent_01")).toBe("parent_01@users.diemtua.invalid");
    expect(publicEmail("parent_01@users.diemtua.invalid")).toBe("");
    expect(publicEmail("parent@example.com")).toBe("parent@example.com");

    expect(
      updateUserSchema.safeParse({
        userId: "user-1",
        name: "Tên Mới",
        username: "parent_01",
        email: "",
        role: "admin",
        password: "",
      }).success,
    ).toBe(true);
    expect(
      updateUserSchema.safeParse({
        userId: "user-1",
        name: "Tên Mới",
        username: "",
        email: "",
        role: "admin",
      }).success,
    ).toBe(false);

    expect(
      updateUserSchema.safeParse({
        userId: "user-1",
        name: "Tên Mới",
        email: "new@example.com",
        role: "admin",
        password: "",
      }).success,
    ).toBe(true);
    expect(
      updateUserSchema.safeParse({
        userId: "user-1",
        name: "Tên Mới",
        email: "new@example.com",
        role: "admin",
        password: "ngan",
      }).success,
    ).toBe(false);

    expect(deleteUserSchema.safeParse({ userId: "user-1" }).success).toBe(true);
    expect(deleteUserSchema.safeParse({ userId: "" }).success).toBe(false);
  });

  it("validates knowledge article input", () => {
    const article = {
      slug: "hieu-adhd-o-tre",
      kind: "guidance",
      category: "Tìm hiểu ADHD",
      title: "Hiểu ADHD ở trẻ",
      summary: "Tóm tắt bài viết.",
      author: "Nhóm biên tập Đồng Hành",
      reviewer: "ThS. Nguyễn Thu Hà",
      publishedAt: "2026-09-10",
      updatedAt: "2026-11-18",
      readMinutes: 6,
      references: ["Nguồn tham khảo"],
      sections: [
        { heading: "Mở đầu", paragraphs: ["Đoạn văn."] },
        { heading: "Ý chính", bullets: ["Ý một."] },
      ],
    };
    expect(saveArticleSchema.safeParse(article).success).toBe(true);
    expect(saveArticleSchema.safeParse({ ...article, slug: "Có Dấu" }).success).toBe(false);
    expect(saveArticleSchema.safeParse({ ...article, category: "Chủ đề khác" }).success).toBe(false);
    expect(saveArticleSchema.safeParse({ ...article, sections: [] }).success).toBe(false);
    expect(saveArticleSchema.safeParse({ ...article, readMinutes: 0 }).success).toBe(false);
    expect(deleteArticleSchema.safeParse({ slug: article.slug }).success).toBe(true);
    expect(deleteArticleSchema.safeParse({ slug: "" }).success).toBe(false);
  });

  it("validates admin location input", () => {
    const valid = {
      id: "trung-tam-moi",
      name: "Trung tâm mới",
      categories: ["special"],
      address: "1 Đường A",
      district: "Quận 1",
      lat: 10.77,
      lng: 106.7,
      phone: "028 1234 5678",
      website: "",
      hours: "Thứ 2 – Thứ 6",
      ageMin: 3,
      ageMax: 12,
      ageLabel: "3 – 12 tuổi",
      verification: "unverified",
      verifiedAt: "2026-12-24",
      source: "Website",
      price: "300.000đ/buổi",
      description: "Mô tả cơ sở.",
      services: ["Lượng giá"],
      supportNeeds: ["ADHD"],
      professionals: [{ name: "Nguyễn Văn A", role: "Chuyên viên" }],
    };
    expect(saveLocationSchema.safeParse(valid).success).toBe(true);
    expect(saveLocationSchema.safeParse({ ...valid, id: "Bad Slug" }).success).toBe(false);
    expect(saveLocationSchema.safeParse({ ...valid, services: [] }).success).toBe(false);
    expect(saveLocationSchema.safeParse({ ...valid, ageMin: 15 }).success).toBe(false);
    expect(saveLocationSchema.safeParse({ ...valid, verifiedAt: "24/12/2026" }).success).toBe(
      false,
    );
  });
});
