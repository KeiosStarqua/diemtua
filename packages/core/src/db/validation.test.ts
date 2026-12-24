import { describe, expect, it } from "vitest";

import {
  createContributionSchema,
  createReportSchema,
  createReviewSchema,
  setUserRoleSchema,
  setVerificationSchema,
} from "./validation";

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
});
