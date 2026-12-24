import { Scalar } from "@scalar/hono-api-reference";
import { createRoute, OpenAPIHono, z } from "@hono/zod-openapi";
import { cors } from "hono/cors";
import { HTTPException } from "hono/http-exception";
import { desc, eq } from "drizzle-orm";

import {
  contribution,
  location,
  locationVerification,
  report,
  review,
} from "@diemtua/core/db/schema";
import {
  createContributionSchema,
  createReportSchema,
  createReviewSchema,
} from "@diemtua/core/db/validation";
import type { VerificationStatus } from "@diemtua/core/lib/categories";

import {
  errorSchema,
  healthSchema,
  idParamsSchema,
  listLocationsQuerySchema,
  listReviewsQuerySchema,
  listSubmissionsQuerySchema,
  locationListSchema,
  locationResponseSchema,
  reportCreatedSchema,
  reportListSchema,
  reviewCreatedSchema,
  reviewListSchema,
  serviceInfoSchema,
  submissionCreatedSchema,
  submissionListSchema,
  submissionModerationInputSchema,
  submissionModeratedSchema,
  userResponseSchema,
  verificationInputSchema,
  verificationResponseSchema,
} from "./schemas";
import type { AppUser, Db, Runtime } from "./runtime";

type AppEnv = {
  Variables: {
    user: AppUser | null;
  };
};

const jsonContent = <T extends z.ZodType>(schema: T) => ({
  content: {
    "application/json": {
      schema,
    },
  },
});

const errorResponse = (description: string) => ({
  description,
  ...jsonContent(errorSchema),
});

const locationOverrides = async (db: Db) => {
  const rows = await db.select().from(locationVerification);
  const overrides: Record<string, VerificationStatus> = {};
  for (const row of rows) overrides[row.locationId] = row.status;
  return overrides;
};

const toLocation = (
  row: typeof location.$inferSelect,
  overrides: Record<string, VerificationStatus>,
) => ({
  id: row.id,
  name: row.name,
  categories: row.categories,
  address: row.address,
  district: row.district,
  lat: row.lat,
  lng: row.lng,
  phone: row.phone,
  ...(row.website ? { website: row.website } : {}),
  hours: row.hours,
  ageMin: row.ageMin,
  ageMax: row.ageMax,
  ageLabel: row.ageLabel,
  verification: overrides[row.id] ?? row.verification,
  verifiedAt: row.verifiedAt,
  source: row.source,
  price: row.price,
  description: row.description,
  services: row.services,
  supportNeeds: row.supportNeeds,
  professionals: row.professionals,
});

const toReview = (row: typeof review.$inferSelect) => ({
  id: row.id,
  locationId: row.locationId,
  author: row.author,
  anonymous: row.anonymous,
  date: row.createdAt.toISOString().slice(0, 10),
  overall: row.overall,
  metrics: {
    quality: row.quality,
    communication: row.communication,
    environment: row.environment,
    transparency: row.transparency,
  },
  text: row.text,
  ...(row.providerReply ? { providerReply: row.providerReply } : {}),
  status: row.status,
});

const toSubmission = (row: typeof contribution.$inferSelect) => ({
  id: row.id,
  name: row.name,
  categories: row.categories,
  address: row.address,
  lat: row.lat,
  lng: row.lng,
  phone: row.phone,
  services: row.services,
  source: row.source,
  status: row.status,
  submittedAt: row.submittedAt.toISOString().slice(0, 10),
  submittedBy: row.submittedBy,
});

const toReport = (row: typeof report.$inferSelect) => ({
  id: row.id,
  locationId: row.locationId,
  locationName: row.locationName,
  reason: row.reason,
  details: row.details,
  submittedAt: row.submittedAt.toISOString().slice(0, 10),
});

const normalizeText = (value: string) =>
  value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

const encodeCursor = (offset: number) => btoa(String(offset));

const decodeCursor = (cursor: string | undefined) => {
  if (!cursor) return 0;
  try {
    const offset = Number(atob(cursor));
    return Number.isInteger(offset) && offset >= 0 ? offset : null;
  } catch {
    return null;
  }
};

const requireUser = (user: AppUser | null): AppUser => {
  if (!user) {
    throw new HTTPException(401, { message: "Bạn cần đăng nhập để thực hiện thao tác này." });
  }
  return user;
};

const requireAdmin = (user: AppUser | null): AppUser => {
  const current = requireUser(user);
  if (current.role !== "admin") {
    throw new HTTPException(403, { message: "Chỉ quản trị viên mới được thực hiện thao tác này." });
  }
  return current;
};

export function createApp(runtime: Runtime) {
  const app = new OpenAPIHono<AppEnv>({
    defaultHook: (result, c) => {
      if (!result.success) {
        return c.json(
          {
            error: result.error.issues[0]?.message ?? "Dữ liệu gửi lên không hợp lệ.",
            issues: result.error.issues,
          },
          400,
        );
      }
    },
  });

  app.onError((error, c) => {
    if (error instanceof HTTPException) {
      return c.json({ error: error.message }, error.status);
    }
    console.error("API error", error);
    return c.json({ error: "Có lỗi xảy ra, vui lòng thử lại." }, 500);
  });

  app.notFound((c) => c.json({ error: "Không tìm thấy đường dẫn." }, 404));

  app.use(
    "*",
    cors({
      origin: (origin) => (runtime.trustedOrigins.includes(origin) ? origin : null),
      credentials: true,
      allowMethods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
      allowHeaders: ["Content-Type"],
    }),
  );

  app.all("/api/auth/*", (c) => runtime.auth.handler(c.req.raw));

  app.use("/v1/*", async (c, next) => {
    const session = await runtime.auth.api.getSession({ headers: c.req.raw.headers });
    const user: AppUser | null = session
      ? {
          id: session.user.id,
          name: session.user.name,
          email: session.user.email,
          role: session.user.role === "admin" ? "admin" : "parent",
        }
      : null;
    c.set("user", user);
    await next();
  });

  app.openapi(
    createRoute({
      method: "get",
      path: "/health",
      tags: ["System"],
      summary: "Health check",
      responses: {
        200: {
          description: "Service is running",
          ...jsonContent(healthSchema),
        },
      },
    }),
    (c) => c.json({ ok: true as const }, 200),
  );

  app.openapi(
    createRoute({
      method: "get",
      path: "/",
      tags: ["System"],
      summary: "API info",
      responses: {
        200: {
          description: "Service metadata",
          ...jsonContent(serviceInfoSchema),
        },
      },
    }),
    (c) =>
      c.json(
        {
          name: "Diem Tua API",
          version: "1.0.0",
          docs: "/docs",
          openapi: "/openapi.json",
        },
        200,
      ),
  );

  app.openapi(
    createRoute({
      method: "get",
      path: "/v1/locations",
      tags: ["Public"],
      summary: "List support locations",
      request: { query: listLocationsQuerySchema },
      responses: {
        200: {
          description: "Locations list",
          ...jsonContent(locationListSchema),
        },
        400: errorResponse("Invalid cursor or query"),
      },
    }),
    async (c) => {
      const query = c.req.valid("query");
      const limit = query.limit ?? 20;
      const offset = decodeCursor(query.cursor);
      if (offset === null) {
        throw new HTTPException(400, { message: "Con trỏ phân trang không hợp lệ." });
      }
      const [overrides, locationRows] = await Promise.all([
        locationOverrides(runtime.db),
        runtime.db.select().from(location),
      ]);
      const needle = query.q ? normalizeText(query.q) : null;
      const filtered = locationRows
        .map((row) => toLocation(row, overrides))
        .filter(
        (location) => {
          if (query.category && !location.categories.includes(query.category)) return false;
          if (query.verification && location.verification !== query.verification) return false;
          if (needle) {
            const haystack = normalizeText(
              [
                location.name,
                location.address,
                location.district,
                location.description,
                ...location.services,
                ...location.supportNeeds,
              ].join(" "),
            );
            if (!haystack.includes(needle)) return false;
          }
          return true;
        },
      );
      const page = filtered.slice(offset, offset + limit);
      return c.json(
        {
          data: page,
          next_cursor: offset + limit < filtered.length ? encodeCursor(offset + limit) : null,
        },
        200,
      );
    },
  );

  app.openapi(
    createRoute({
      method: "get",
      path: "/v1/locations/{id}",
      tags: ["Public"],
      summary: "Get a support location",
      request: { params: idParamsSchema },
      responses: {
        200: {
          description: "Location detail",
          ...jsonContent(locationResponseSchema),
        },
        404: errorResponse("Location not found"),
      },
    }),
    async (c) => {
      const { id } = c.req.valid("param");
      const [locationRow] = await runtime.db
        .select()
        .from(location)
        .where(eq(location.id, id));
      if (!locationRow) {
        throw new HTTPException(404, { message: "Không tìm thấy địa điểm." });
      }
      const overrides = await locationOverrides(runtime.db);
      return c.json({ data: toLocation(locationRow, overrides) }, 200);
    },
  );

  app.openapi(
    createRoute({
      method: "get",
      path: "/v1/locations/{id}/reviews",
      tags: ["Public"],
      summary: "List published reviews for a location",
      request: { params: idParamsSchema },
      responses: {
        200: {
          description: "Published reviews",
          ...jsonContent(reviewListSchema),
        },
        404: errorResponse("Location not found"),
      },
    }),
    async (c) => {
      const { id } = c.req.valid("param");
      const existing = await runtime.db
        .select({ id: location.id })
        .from(location)
        .where(eq(location.id, id));
      if (existing.length === 0) {
        throw new HTTPException(404, { message: "Không tìm thấy địa điểm." });
      }
      const rows = await runtime.db
        .select()
        .from(review)
        .where(eq(review.locationId, id))
        .orderBy(desc(review.createdAt));
      return c.json(
        {
          data: rows.filter((row) => row.status === "published").map(toReview),
          next_cursor: null,
        },
        200,
      );
    },
  );

  app.openapi(
    createRoute({
      method: "get",
      path: "/v1/me",
      tags: ["Account"],
      summary: "Get the signed-in user",
      security: [{ cookieAuth: [] }],
      responses: {
        200: {
          description: "Current user",
          ...jsonContent(userResponseSchema),
        },
        401: errorResponse("Not signed in"),
      },
    }),
    (c) => c.json({ data: requireUser(c.get("user")) }, 200),
  );

  app.openapi(
    createRoute({
      method: "post",
      path: "/v1/reviews",
      tags: ["Account"],
      summary: "Submit a review for moderation",
      security: [{ cookieAuth: [] }],
      request: {
        body: {
          required: true,
          ...jsonContent(createReviewSchema),
        },
      },
      responses: {
        201: {
          description: "Review created as pending",
          ...jsonContent(reviewCreatedSchema),
        },
        400: errorResponse("Invalid input"),
        401: errorResponse("Not signed in"),
      },
    }),
    async (c) => {
      const user = requireUser(c.get("user"));
      const input = c.req.valid("json");
      const existing = await runtime.db
        .select({ id: location.id })
        .from(location)
        .where(eq(location.id, input.locationId));
      if (existing.length === 0) {
        throw new HTTPException(400, { message: "Địa điểm không tồn tại." });
      }
      const total =
        input.metrics.quality +
        input.metrics.communication +
        input.metrics.environment +
        input.metrics.transparency;
      const id = crypto.randomUUID();
      await runtime.db.insert(review).values({
        id,
        locationId: input.locationId,
        userId: user.id,
        author: input.anonymous ? "Phụ huynh ẩn danh" : user.name,
        anonymous: input.anonymous,
        overall: Math.round((total / 4) * 10) / 10,
        ...input.metrics,
        text: input.text,
        status: "pending",
        createdAt: new Date(),
      });
      return c.json({ data: { id, status: "pending" as const } }, 201);
    },
  );

  app.openapi(
    createRoute({
      method: "post",
      path: "/v1/submissions",
      tags: ["Account"],
      summary: "Submit a new location for moderation",
      security: [{ cookieAuth: [] }],
      request: {
        body: {
          required: true,
          ...jsonContent(createContributionSchema),
        },
      },
      responses: {
        201: {
          description: "Submission created as pending",
          ...jsonContent(submissionCreatedSchema),
        },
        400: errorResponse("Invalid input"),
        401: errorResponse("Not signed in"),
      },
    }),
    async (c) => {
      const user = requireUser(c.get("user"));
      const input = c.req.valid("json");
      const id = crypto.randomUUID();
      await runtime.db.insert(contribution).values({
        id,
        userId: user.id,
        ...input,
        status: "pending",
        submittedAt: new Date(),
        submittedBy: user.name,
      });
      return c.json({ data: { id, status: "pending" as const } }, 201);
    },
  );

  app.openapi(
    createRoute({
      method: "post",
      path: "/v1/reports",
      tags: ["Public"],
      summary: "Report incorrect location information",
      request: {
        body: {
          required: true,
          ...jsonContent(createReportSchema),
        },
      },
      responses: {
        201: {
          description: "Report created",
          ...jsonContent(reportCreatedSchema),
        },
        400: errorResponse("Invalid input"),
      },
    }),
    async (c) => {
      const input = c.req.valid("json");
      const [locationRow] = await runtime.db
        .select()
        .from(location)
        .where(eq(location.id, input.locationId));
      if (!locationRow) {
        throw new HTTPException(400, { message: "Địa điểm không tồn tại." });
      }
      const id = crypto.randomUUID();
      await runtime.db.insert(report).values({
        id,
        locationId: locationRow.id,
        locationName: locationRow.name,
        reason: input.reason,
        details: input.details,
        submittedAt: new Date(),
        userId: c.get("user")?.id ?? null,
      });
      return c.json({ data: { id } }, 201);
    },
  );

  app.openapi(
    createRoute({
      method: "get",
      path: "/v1/admin/submissions",
      tags: ["Admin"],
      summary: "List location submissions",
      security: [{ cookieAuth: [] }],
      request: { query: listSubmissionsQuerySchema },
      responses: {
        200: {
          description: "Submissions list",
          ...jsonContent(submissionListSchema),
        },
        401: errorResponse("Not signed in"),
        403: errorResponse("Admin only"),
      },
    }),
    async (c) => {
      requireAdmin(c.get("user"));
      const query = c.req.valid("query");
      const rows = query.status
        ? await runtime.db
            .select()
            .from(contribution)
            .where(eq(contribution.status, query.status))
            .orderBy(desc(contribution.submittedAt))
        : await runtime.db.select().from(contribution).orderBy(desc(contribution.submittedAt));
      return c.json({ data: rows.map(toSubmission), next_cursor: null }, 200);
    },
  );

  app.openapi(
    createRoute({
      method: "patch",
      path: "/v1/admin/submissions/{id}",
      tags: ["Admin"],
      summary: "Approve or reject a submission",
      security: [{ cookieAuth: [] }],
      request: {
        params: idParamsSchema,
        body: {
          required: true,
          ...jsonContent(submissionModerationInputSchema),
        },
      },
      responses: {
        200: {
          description: "Submission updated",
          ...jsonContent(submissionModeratedSchema),
        },
        401: errorResponse("Not signed in"),
        403: errorResponse("Admin only"),
        404: errorResponse("Submission not found"),
      },
    }),
    async (c) => {
      requireAdmin(c.get("user"));
      const { id } = c.req.valid("param");
      const { status } = c.req.valid("json");
      const existing = await runtime.db
        .select({ id: contribution.id })
        .from(contribution)
        .where(eq(contribution.id, id));
      if (existing.length === 0) {
        throw new HTTPException(404, { message: "Không tìm thấy đề xuất." });
      }
      await runtime.db.update(contribution).set({ status }).where(eq(contribution.id, id));
      return c.json({ data: { id, status } }, 200);
    },
  );

  app.openapi(
    createRoute({
      method: "get",
      path: "/v1/admin/reviews",
      tags: ["Admin"],
      summary: "List reviews for moderation",
      security: [{ cookieAuth: [] }],
      request: { query: listReviewsQuerySchema },
      responses: {
        200: {
          description: "Reviews list",
          ...jsonContent(reviewListSchema),
        },
        401: errorResponse("Not signed in"),
        403: errorResponse("Admin only"),
      },
    }),
    async (c) => {
      requireAdmin(c.get("user"));
      const query = c.req.valid("query");
      const rows = query.status
        ? await runtime.db
            .select()
            .from(review)
            .where(eq(review.status, query.status))
            .orderBy(desc(review.createdAt))
        : await runtime.db.select().from(review).orderBy(desc(review.createdAt));
      return c.json({ data: rows.map(toReview), next_cursor: null }, 200);
    },
  );

  app.openapi(
    createRoute({
      method: "post",
      path: "/v1/admin/reviews/{id}/approve",
      tags: ["Admin"],
      summary: "Publish a pending review",
      security: [{ cookieAuth: [] }],
      request: { params: idParamsSchema },
      responses: {
        200: {
          description: "Review published",
          ...jsonContent(reviewCreatedSchema),
        },
        401: errorResponse("Not signed in"),
        403: errorResponse("Admin only"),
        404: errorResponse("Review not found"),
      },
    }),
    async (c) => {
      requireAdmin(c.get("user"));
      const { id } = c.req.valid("param");
      const existing = await runtime.db
        .select({ id: review.id })
        .from(review)
        .where(eq(review.id, id));
      if (existing.length === 0) {
        throw new HTTPException(404, { message: "Không tìm thấy đánh giá." });
      }
      await runtime.db.update(review).set({ status: "published" }).where(eq(review.id, id));
      return c.json({ data: { id, status: "published" as const } }, 200);
    },
  );

  app.openapi(
    createRoute({
      method: "get",
      path: "/v1/admin/reports",
      tags: ["Admin"],
      summary: "List community reports",
      security: [{ cookieAuth: [] }],
      responses: {
        200: {
          description: "Reports list",
          ...jsonContent(reportListSchema),
        },
        401: errorResponse("Not signed in"),
        403: errorResponse("Admin only"),
      },
    }),
    async (c) => {
      requireAdmin(c.get("user"));
      const rows = await runtime.db.select().from(report).orderBy(desc(report.submittedAt));
      return c.json({ data: rows.map(toReport), next_cursor: null }, 200);
    },
  );

  app.openapi(
    createRoute({
      method: "put",
      path: "/v1/admin/locations/{id}/verification",
      tags: ["Admin"],
      summary: "Set a location verification override",
      security: [{ cookieAuth: [] }],
      request: {
        params: idParamsSchema,
        body: {
          required: true,
          ...jsonContent(verificationInputSchema),
        },
      },
      responses: {
        200: {
          description: "Verification updated",
          ...jsonContent(verificationResponseSchema),
        },
        400: errorResponse("Invalid input or location"),
        401: errorResponse("Not signed in"),
        403: errorResponse("Admin only"),
      },
    }),
    async (c) => {
      const admin = requireAdmin(c.get("user"));
      const { id } = c.req.valid("param");
      const { status } = c.req.valid("json");
      const existing = await runtime.db
        .select({ id: location.id })
        .from(location)
        .where(eq(location.id, id));
      if (existing.length === 0) {
        throw new HTTPException(400, { message: "Địa điểm không tồn tại." });
      }
      const now = new Date();
      await runtime.db
        .insert(locationVerification)
        .values({ locationId: id, status, updatedBy: admin.id, updatedAt: now })
        .onConflictDoUpdate({
          target: locationVerification.locationId,
          set: { status, updatedBy: admin.id, updatedAt: now },
        });
      return c.json({ data: { locationId: id, status } }, 200);
    },
  );

  app.openAPIRegistry.registerComponent("securitySchemes", "cookieAuth", {
    type: "apiKey",
    in: "cookie",
    name: "better-auth.session_token",
    description:
      "Better Auth session cookie (add __Secure- prefix in production). Send credentials with cross-origin requests.",
  });

  app.doc31("/openapi.json", {
    openapi: "3.1.0",
    info: {
      version: "1.0.0",
      title: "Diem Tua API",
      description:
        "Open API for inclusive and special education support locations in Vietnam: public directory, community reviews, submissions, reports and admin moderation.",
    },
    servers: [{ url: "/", description: "Current origin" }],
    tags: [
      { name: "System", description: "Health and service metadata" },
      { name: "Public", description: "Public data, no authentication required" },
      { name: "Account", description: "Signed-in contributors" },
      { name: "Admin", description: "Moderation and verification (admin role required)" },
    ],
  });

  app.get(
    "/docs",
    Scalar({
      url: "/openapi.json",
      pageTitle: "Diem Tua API Reference",
    }),
  );

  return app;
}

export type App = ReturnType<typeof createApp>;
