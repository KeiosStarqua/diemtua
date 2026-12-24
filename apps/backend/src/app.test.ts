import path from "node:path";

import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import { beforeAll, describe, expect, it } from "vitest";

import { createAuth } from "@diemtua/core/auth/create";
import * as schema from "@diemtua/core/db/schema";

import { createApp } from "./app";
import type { Db } from "./runtime";

const origin = "http://localhost:3002";

let app: ReturnType<typeof createApp>;
let sqlite: Database.Database;
let db: Db;

const cookieFrom = (response: Response) =>
  response.headers
    .getSetCookie()
    .map((value) => value.split(";")[0])
    .join("; ");

beforeAll(() => {
  sqlite = new Database(":memory:");
  db = drizzle(sqlite, { schema }) as unknown as Db;
  migrate(db as never, {
    migrationsFolder: path.resolve(import.meta.dirname, "../../web/migrations"),
  });
  const trustedOrigins = ["http://localhost:3000", "http://localhost:3001", origin];
  const auth = createAuth({
    db,
    secret: "test-secret-0123456789abcdef0123456789abcdef",
    baseURL: origin,
    trustedOrigins,
  });
  app = createApp({ db, auth, trustedOrigins });
});

describe("Diem Tua API", () => {
  it("serves health, OpenAPI 3.1 and Scalar docs", async () => {
    const health = await app.request(`${origin}/health`);
    expect(health.status).toBe(200);
    expect(await health.json()).toEqual({ ok: true });

    const spec = await app.request(`${origin}/openapi.json`);
    expect(spec.status).toBe(200);
    const document = (await spec.json()) as {
      openapi: string;
      paths: Record<string, unknown>;
    };
    expect(document.openapi).toBe("3.1.0");
    expect(document.paths["/v1/locations"]).toBeDefined();
    expect(document.paths["/v1/admin/reviews/{id}/approve"]).toBeDefined();

    const docs = await app.request(`${origin}/docs`);
    expect(docs.status).toBe(200);
    expect(await docs.text()).toContain("Diem Tua API Reference");
  });

  it("filters public locations and keeps verification overrides", async () => {
    const page = await app.request(`${origin}/v1/locations?limit=2`);
    expect(page.status).toBe(200);
    const body = (await page.json()) as {
      data: Array<{ id: string; categories: string[] }>;
      next_cursor: string | null;
    };
    expect(body.data).toHaveLength(2);
    expect(body.next_cursor).toBeTruthy();

    const next = await app.request(
      `${origin}/v1/locations?limit=2&cursor=${body.next_cursor}`,
    );
    const nextBody = (await next.json()) as { data: Array<{ id: string }> };
    expect(nextBody.data[0]?.id).not.toBe(body.data[0]?.id);

    const search = await app.request(
      `${origin}/v1/locations?q=${encodeURIComponent("Nhi Đồng 1")}`,
    );
    const searchBody = (await search.json()) as { data: Array<{ id: string }> };
    expect(searchBody.data.some((item) => item.id === "benh-vien-nhi-dong-1")).toBe(true);

    const badCursor = await app.request(`${origin}/v1/locations?cursor=not-base64`);
    expect(badCursor.status).toBe(400);
  });

  it("enforces auth and moderation flow end to end", async () => {
    const anonymousReview = await app.request(`${origin}/v1/reviews`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        locationId: "benh-vien-nhi-dong-1",
        text: "Trải nghiệm đủ dài để gửi kiểm duyệt.",
        anonymous: false,
        metrics: { quality: 5, communication: 4, environment: 4, transparency: 3 },
      }),
    });
    expect(anonymousReview.status).toBe(401);

    const signUp = await app.request(`${origin}/api/auth/sign-up/email`, {
      method: "POST",
      headers: { "content-type": "application/json", origin },
      body: JSON.stringify({
        name: "Phụ Huynh",
        email: "parent@example.com",
        password: "password123",
      }),
    });
    expect(signUp.status).toBe(200);
    const parentCookie = cookieFrom(signUp);

    const review = await app.request(`${origin}/v1/reviews`, {
      method: "POST",
      headers: { "content-type": "application/json", cookie: parentCookie },
      body: JSON.stringify({
        locationId: "benh-vien-nhi-dong-1",
        text: "Trải nghiệm đủ dài để gửi kiểm duyệt.",
        anonymous: false,
        metrics: { quality: 5, communication: 4, environment: 4, transparency: 3 },
      }),
    });
    expect(review.status).toBe(201);
    const reviewBody = (await review.json()) as { data: { id: string; status: string } };
    expect(reviewBody.data.status).toBe("pending");

    const publicReviews = await app.request(`${origin}/v1/locations/benh-vien-nhi-dong-1/reviews`);
    expect(((await publicReviews.json()) as { data: unknown[] }).data).toHaveLength(0);

    const forbidden = await app.request(`${origin}/v1/admin/submissions`, {
      headers: { cookie: parentCookie },
    });
    expect(forbidden.status).toBe(403);

    const submission = await app.request(`${origin}/v1/submissions`, {
      method: "POST",
      headers: { "content-type": "application/json", cookie: parentCookie },
      body: JSON.stringify({
        name: "Trung tâm mới",
        categories: ["medical"],
        address: "1 Đường A",
        lat: 10.77,
        lng: 106.7,
        phone: "028 1234 5678",
        services: "Lượng giá",
        source: "Website",
      }),
    });
    expect(submission.status).toBe(201);
    const submissionBody = (await submission.json()) as { data: { id: string } };

    const publicReport = await app.request(`${origin}/v1/reports`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        locationId: "benh-vien-nhi-dong-1",
        locationName: "Bệnh viện Nhi Đồng 1",
        reason: "Thông tin liên hệ sai",
        details: "",
      }),
    });
    expect(publicReport.status).toBe(201);

    sqlite.prepare("UPDATE user SET role = 'admin' WHERE email = ?").run("parent@example.com");
    const adminHeaders = { cookie: parentCookie };

    const pendingReviews = await app.request(
      `${origin}/v1/admin/reviews?status=pending`,
      { headers: adminHeaders },
    );
    expect(pendingReviews.status).toBe(200);
    expect(
      ((await pendingReviews.json()) as { data: Array<{ id: string }> }).data.some(
        (item) => item.id === reviewBody.data.id,
      ),
    ).toBe(true);

    const approve = await app.request(
      `${origin}/v1/admin/reviews/${reviewBody.data.id}/approve`,
      { method: "POST", headers: adminHeaders },
    );
    expect(approve.status).toBe(200);

    const published = await app.request(`${origin}/v1/locations/benh-vien-nhi-dong-1/reviews`);
    expect(((await published.json()) as { data: unknown[] }).data).toHaveLength(1);

    const moderate = await app.request(`${origin}/v1/admin/submissions/${submissionBody.data.id}`, {
      method: "PATCH",
      headers: { ...adminHeaders, "content-type": "application/json" },
      body: JSON.stringify({ status: "approved" }),
    });
    expect(moderate.status).toBe(200);

    const verify = await app.request(`${origin}/v1/admin/locations/benh-vien-nhi-dong-1/verification`, {
      method: "PUT",
      headers: { ...adminHeaders, "content-type": "application/json" },
      body: JSON.stringify({ status: "outdated" }),
    });
    expect(verify.status).toBe(200);

    const location = await app.request(`${origin}/v1/locations/benh-vien-nhi-dong-1`);
    const locationBody = (await location.json()) as { data: { verification: string } };
    expect(locationBody.data.verification).toBe("outdated");

    const reports = await app.request(`${origin}/v1/admin/reports`, { headers: adminHeaders });
    expect(
      ((await reports.json()) as { data: unknown[] }).data.length,
    ).toBeGreaterThan(0);

    const me = await app.request(`${origin}/v1/me`, { headers: adminHeaders });
    const meBody = (await me.json()) as { data: { role: string } };
    expect(meBody.data.role).toBe("admin");
  });

  it("signs in with either username or email", async () => {
    const signUp = await app.request(`${origin}/api/auth/sign-up/email`, {
      method: "POST",
      headers: { "content-type": "application/json", origin },
      body: JSON.stringify({
        name: "Phụ Huynh Tên",
        email: "username-parent@example.com",
        username: "parent_user",
        password: "password123",
      }),
    });
    expect(signUp.status).toBe(200);

    const byUsername = await app.request(`${origin}/api/auth/sign-in/username`, {
      method: "POST",
      headers: { "content-type": "application/json", origin },
      body: JSON.stringify({ username: "parent_user", password: "password123" }),
    });
    expect(byUsername.status).toBe(200);
    const usernameBody = (await byUsername.json()) as {
      user: { username: string; email: string };
    };
    expect(usernameBody.user.username).toBe("parent_user");
    expect(usernameBody.user.email).toBe("username-parent@example.com");

    const byEmail = await app.request(`${origin}/api/auth/sign-in/email`, {
      method: "POST",
      headers: { "content-type": "application/json", origin },
      body: JSON.stringify({
        email: "username-parent@example.com",
        password: "password123",
      }),
    });
    expect(byEmail.status).toBe(200);
  });
});
