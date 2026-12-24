import { and, desc, eq, or } from "drizzle-orm";
import { z } from "zod";

import { db } from "../db";
import {
  article,
  contribution,
  location,
  locationVerification,
  report,
  review,
  savedLocation,
  user,
} from "../db/schema";
import {
  createContributionSchema,
  createReportSchema,
  createReviewSchema,
  createUserSchema,
  deleteArticleSchema,
  deleteUserSchema,
  deleteLocationSchema,
  moderateContributionSchema,
  saveArticleSchema,
  saveLocationSchema,
  setUserRoleSchema,
  setVerificationSchema,
  toggleSavedSchema,
  updateUserSchema,
} from "../db/validation";
import type { Location } from "../data/locations";
import type {
  AppState,
  AppUser,
  Contribution,
  ManagedUser,
  Report,
  StoredReview,
  UserRole,
} from "../lib/app-types";
import type { VerificationStatus } from "../lib/categories";
import type { Article } from "../lib/knowledge";
import {
  placeholderEmail,
  publicEmail,
} from "../lib/username";
import { auth } from "../lib/auth";

class HttpError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

async function getSessionUser(request: Request): Promise<AppUser | null> {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) return null;
  const role: UserRole = session.user.role === "admin" ? "admin" : "parent";
  return {
    id: session.user.id,
    name: session.user.name,
    email: publicEmail(session.user.email),
    username: session.user.username ?? null,
    role,
  };
}

function requireUser(user: AppUser | null): AppUser {
  if (!user) throw new HttpError(401, "Bạn cần đăng nhập để thực hiện thao tác này.");
  return user;
}

function requireAdmin(user: AppUser | null): AppUser {
  const current = requireUser(user);
  if (current.role !== "admin") throw new HttpError(403, "Chỉ quản trị viên mới được thực hiện thao tác này.");
  return current;
}

function mapReview(row: typeof review.$inferSelect): StoredReview {
  return {
    id: row.id,
    locationId: row.locationId,
    userId: row.userId,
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
    providerReply: row.providerReply ?? undefined,
    status: row.status,
  };
}

function mapContribution(row: typeof contribution.$inferSelect): Contribution {
  return {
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
  };
}

function mapReport(row: typeof report.$inferSelect): Report {
  return {
    id: row.id,
    locationId: row.locationId,
    locationName: row.locationName,
    reason: row.reason,
    details: row.details,
    submittedAt: row.submittedAt.toISOString().slice(0, 10),
  };
}

function mapUser(row: typeof user.$inferSelect): ManagedUser {
  return {
    id: row.id,
    name: row.name,
    email: publicEmail(row.email),
    username: row.username ?? null,
    role: row.role,
    createdAt: row.createdAt.toISOString().slice(0, 10),
  };
}

function mapArticle(row: typeof article.$inferSelect): Article {
  return {
    slug: row.slug,
    kind: row.kind,
    category: row.category,
    title: row.title,
    summary: row.summary,
    author: row.author,
    reviewer: row.reviewer ?? undefined,
    publishedAt: row.publishedAt,
    updatedAt: row.updatedAt,
    readMinutes: row.readMinutes,
    references: row.references,
    sections: row.sections,
  };
}

function mapLocation(row: typeof location.$inferSelect): Location {
  return {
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
    verification: row.verification,
    verifiedAt: row.verifiedAt,
    source: row.source,
    price: row.price,
    description: row.description,
    services: row.services,
    supportNeeds: row.supportNeeds,
    professionals: row.professionals,
  };
}

function assertLocation(locationId: string) {
  return findLocationRow(locationId).then((row) => {
    if (!row) throw new HttpError(400, "Địa điểm không tồn tại.");
    return row;
  });
}

function findLocationRow(locationId: string) {
  return db
    .select()
    .from(location)
    .where(eq(location.id, locationId))
    .then((rows) => rows[0]);
}

export async function getAppState(request: Request): Promise<AppState> {
  const currentUser = await getSessionUser(request);

  const [locationRows, overrideRows] = await Promise.all([
    db.select().from(location),
    db.select().from(locationVerification),
  ]);
  const locations = locationRows.map(mapLocation);
  const verificationOverrides: Record<string, VerificationStatus> = {};
  for (const row of overrideRows) verificationOverrides[row.locationId] = row.status;

  const articles = (
    await db.select().from(article).orderBy(desc(article.updatedAt))
  ).map(mapArticle);

  if (!currentUser) {
    const reviews = await db
      .select()
      .from(review)
      .where(eq(review.status, "published"))
      .orderBy(desc(review.createdAt));
    return {
      user: null,
      locations,
      savedIds: [],
      reviews: reviews.map(mapReview),
      myReviews: [],
      contributions: [],
      reports: [],
      users: [],
      verificationOverrides,
      articles,
    };
  }

  const [saved, visibleReviews, myReviewRows, contributions, reportRows, userRows] = await Promise.all([
    db
      .select({ locationId: savedLocation.locationId })
      .from(savedLocation)
      .where(eq(savedLocation.userId, currentUser.id)),
    db
      .select()
      .from(review)
      .where(or(eq(review.status, "published"), eq(review.userId, currentUser.id)))
      .orderBy(desc(review.createdAt)),
    db
      .select()
      .from(review)
      .where(eq(review.userId, currentUser.id))
      .orderBy(desc(review.createdAt)),
    currentUser.role === "admin"
      ? db.select().from(contribution).orderBy(desc(contribution.submittedAt))
      : db
          .select()
          .from(contribution)
          .where(eq(contribution.userId, currentUser.id))
          .orderBy(desc(contribution.submittedAt)),
    currentUser.role === "admin"
      ? db.select().from(report).orderBy(desc(report.submittedAt))
      : Promise.resolve([] as (typeof report.$inferSelect)[]),
    currentUser.role === "admin"
      ? db.select().from(user).orderBy(desc(user.createdAt))
      : Promise.resolve([] as (typeof user.$inferSelect)[]),
  ]);

  return {
    user: currentUser,
    locations,
    savedIds: saved.map((row) => row.locationId),
    reviews: visibleReviews.map(mapReview),
    myReviews: myReviewRows.map(mapReview),
    contributions: contributions.map(mapContribution),
    reports: reportRows.map(mapReport),
    users: userRows.map(mapUser),
    verificationOverrides,
    articles,
  };
}

async function parseBody<T>(request: Request, schema: z.ZodType<T>): Promise<T> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    throw new HttpError(400, "Dữ liệu gửi lên không hợp lệ.");
  }
  const result = schema.safeParse(body);
  if (!result.success) {
    throw new HttpError(400, result.error.issues[0]?.message ?? "Dữ liệu gửi lên không hợp lệ.");
  }
  return result.data;
}

export async function handleAppAction(request: Request): Promise<Response> {
  try {
    const action = new URL(request.url).pathname.replace(/^\/api\/app\/?/, "").replace(/\/$/, "");
    const currentUser = await getSessionUser(request);
    const now = new Date();

    switch (action) {
      case "saved": {
        const user = requireUser(currentUser);
        const input = await parseBody(request, toggleSavedSchema);
        await assertLocation(input.locationId);
        const existing = await db
          .select()
          .from(savedLocation)
          .where(
            and(
              eq(savedLocation.userId, user.id),
              eq(savedLocation.locationId, input.locationId),
            ),
          );
        if (existing.length > 0) {
          await db
            .delete(savedLocation)
            .where(
              and(
                eq(savedLocation.userId, user.id),
                eq(savedLocation.locationId, input.locationId),
              ),
            );
        } else {
          await db.insert(savedLocation).values({
            userId: user.id,
            locationId: input.locationId,
            createdAt: now,
          });
        }
        return Response.json({ ok: true });
      }

      case "reviews": {
        const user = requireUser(currentUser);
        const input = await parseBody(request, createReviewSchema);
        await assertLocation(input.locationId);
        const total =
          input.metrics.quality +
          input.metrics.communication +
          input.metrics.environment +
          input.metrics.transparency;
        await db.insert(review).values({
          id: crypto.randomUUID(),
          locationId: input.locationId,
          userId: user.id,
          author: input.anonymous ? "Phụ huynh ẩn danh" : user.name,
          anonymous: input.anonymous,
          overall: Math.round((total / 4) * 10) / 10,
          ...input.metrics,
          text: input.text,
          status: "pending",
          createdAt: now,
        });
        return Response.json({ ok: true });
      }

      case "contributions": {
        const user = requireUser(currentUser);
        const input = await parseBody(request, createContributionSchema);
        await db.insert(contribution).values({
          id: crypto.randomUUID(),
          userId: user.id,
          ...input,
          status: "pending",
          submittedAt: now,
          submittedBy: user.name,
        });
        return Response.json({ ok: true });
      }

      case "contributions/moderate": {
        requireAdmin(currentUser);
        const input = await parseBody(request, moderateContributionSchema);
        const result = await db
          .update(contribution)
          .set({ status: input.status })
          .where(eq(contribution.id, input.id));
        if (result.meta.changes === 0) throw new HttpError(404, "Không tìm thấy đề xuất.");
        return Response.json({ ok: true });
      }

      case "reports": {
        const input = await parseBody(request, createReportSchema);
        const locationRow = await assertLocation(input.locationId);
        await db.insert(report).values({
          id: crypto.randomUUID(),
          locationId: locationRow.id,
          locationName: locationRow.name,
          reason: input.reason,
          details: input.details,
          submittedAt: now,
          userId: currentUser?.id ?? null,
        });
        return Response.json({ ok: true });
      }

      case "users/role": {
        const admin = requireAdmin(currentUser);
        const input = await parseBody(request, setUserRoleSchema);
        if (input.userId === admin.id && input.role !== "admin") {
          throw new HttpError(400, "Bạn không thể tự hạ quyền quản trị của mình.");
        }
        const result = await db
          .update(user)
          .set({ role: input.role, updatedAt: now })
          .where(eq(user.id, input.userId));
        if (result.meta.changes === 0) throw new HttpError(404, "Không tìm thấy người dùng.");
        return Response.json({ ok: true });
      }

      case "users/create": {
        requireAdmin(currentUser);
        const input = await parseBody(request, createUserSchema);
        const email =
          input.email ?? (input.username ? placeholderEmail(input.username) : null);
        if (!email) {
          throw new HttpError(400, "Vui lòng nhập email hoặc tên đăng nhập.");
        }
        const authContext = await auth.$context;
        if (await authContext.internalAdapter.findUserByEmail(email)) {
          throw new HttpError(
            400,
            input.email
              ? "Email này đã được sử dụng."
              : "Tên đăng nhập này đã được sử dụng.",
          );
        }
        if (input.username) {
          const [existingUsername] = await db
            .select({ id: user.id })
            .from(user)
            .where(eq(user.username, input.username));
          if (existingUsername) {
            throw new HttpError(400, "Tên đăng nhập này đã được sử dụng.");
          }
        }
        const passwordHash = await authContext.password.hash(input.password);
        let created: { id: string };
        try {
          created = await authContext.internalAdapter.createUser(
            {
              name: input.name,
              email,
              emailVerified: false,
              role: input.role,
              ...(input.username ? { username: input.username } : {}),
            },
            { method: "admin" },
          );
        } catch (error) {
          if (
            error instanceof Error &&
            /UNIQUE constraint failed.*user\.(email|username)/i.test(error.message)
          ) {
            throw new HttpError(400, "Email hoặc tên đăng nhập này đã được sử dụng.");
          }
          throw error;
        }
        try {
          await authContext.internalAdapter.linkAccount({
            providerId: "credential",
            accountId: created.id,
            userId: created.id,
            password: passwordHash,
          });
        } catch (error) {
          await authContext.internalAdapter
            .deleteUser(created.id)
            .catch(() => undefined);
          throw error;
        }
        return Response.json({ ok: true });
      }

      case "users/update": {
        const admin = requireAdmin(currentUser);
        const input = await parseBody(request, updateUserSchema);
        if (input.userId === admin.id && input.role !== "admin") {
          throw new HttpError(400, "Bạn không thể tự hạ quyền quản trị của mình.");
        }
        if (input.userId === admin.id && input.password) {
          throw new HttpError(400, "Vui lòng dùng trang Đổi mật khẩu để đổi mật khẩu của bạn.");
        }
        const [target] = await db
          .select({ id: user.id, email: user.email })
          .from(user)
          .where(eq(user.id, input.userId));
        if (!target) throw new HttpError(404, "Không tìm thấy người dùng.");
        const authContext = await auth.$context;
        const username = input.username ?? null;
        const email =
          input.email ?? (username ? placeholderEmail(username) : null);
        if (!email) {
          throw new HttpError(400, "Vui lòng nhập email hoặc tên đăng nhập.");
        }
        if (input.username) {
          const existingUsername = await db
            .select({ id: user.id })
            .from(user)
            .where(eq(user.username, input.username));
          if (existingUsername.some((row) => row.id !== input.userId)) {
            throw new HttpError(400, "Tên đăng nhập này đã được sử dụng.");
          }
        }
        if (email !== target.email) {
          const existing = await authContext.internalAdapter.findUserByEmail(email);
          if (existing && existing.user.id !== input.userId) {
            throw new HttpError(
              400,
              input.email ? "Email này đã được sử dụng." : "Tên đăng nhập này đã được sử dụng.",
            );
          }
        }
        try {
          await db
            .update(user)
            .set({
              name: input.name,
              email,
              username,
              role: input.role,
              updatedAt: now,
            })
            .where(eq(user.id, input.userId));
        } catch (error) {
          if (
            error instanceof Error &&
            /UNIQUE constraint failed.*user\.(email|username)/i.test(error.message)
          ) {
            throw new HttpError(400, "Email hoặc tên đăng nhập này đã được sử dụng.");
          }
          throw error;
        }
        if (input.password) {
          const passwordHash = await authContext.password.hash(input.password);
          const account = await authContext.internalAdapter.findCredentialAccount(
            input.userId,
          );
          if (account) {
            await authContext.internalAdapter.updateAccount(account.id, {
              password: passwordHash,
            });
          } else {
            await authContext.internalAdapter.linkAccount({
              providerId: "credential",
              accountId: input.userId,
              userId: input.userId,
              password: passwordHash,
            });
          }
          await authContext.internalAdapter.deleteUserSessions(input.userId);
        }
        return Response.json({ ok: true });
      }

      case "users/delete": {
        const admin = requireAdmin(currentUser);
        const input = await parseBody(request, deleteUserSchema);
        if (input.userId === admin.id) {
          throw new HttpError(400, "Bạn không thể tự xóa tài khoản của mình.");
        }
        const [target] = await db
          .select({ id: user.id })
          .from(user)
          .where(eq(user.id, input.userId));
        if (!target) throw new HttpError(404, "Không tìm thấy người dùng.");
        const authContext = await auth.$context;
        await authContext.internalAdapter.deleteUser(input.userId);
        await authContext.internalAdapter.deleteUserSessions(input.userId);
        return Response.json({ ok: true });
      }

      case "articles/save": {
        requireAdmin(currentUser);
        const input = await parseBody(request, saveArticleSchema);
        const values = { ...input, reviewer: input.reviewer || null };
        await db
          .insert(article)
          .values(values)
          .onConflictDoUpdate({ target: article.slug, set: values });
        return Response.json({ ok: true });
      }

      case "articles/delete": {
        requireAdmin(currentUser);
        const input = await parseBody(request, deleteArticleSchema);
        const result = await db.delete(article).where(eq(article.slug, input.slug));
        if (result.meta.changes === 0) throw new HttpError(404, "Không tìm thấy bài viết.");
        return Response.json({ ok: true });
      }

      case "verifications": {
        const user = requireAdmin(currentUser);
        const input = await parseBody(request, setVerificationSchema);
        await assertLocation(input.locationId);
        await db
          .insert(locationVerification)
          .values({
            locationId: input.locationId,
            status: input.status,
            updatedBy: user.id,
            updatedAt: now,
          })
          .onConflictDoUpdate({
            target: locationVerification.locationId,
            set: { status: input.status, updatedBy: user.id, updatedAt: now },
          });
        return Response.json({ ok: true });
      }

      case "locations/save": {
        requireAdmin(currentUser);
        const input = await parseBody(request, saveLocationSchema);
        const values = { ...input, website: input.website || null };
        await db
          .insert(location)
          .values(values)
          .onConflictDoUpdate({ target: location.id, set: values });
        return Response.json({ ok: true });
      }

      case "locations/delete": {
        requireAdmin(currentUser);
        const input = await parseBody(request, deleteLocationSchema);
        const result = await db.delete(location).where(eq(location.id, input.id));
        if (result.meta.changes === 0) throw new HttpError(404, "Không tìm thấy địa điểm.");
        await db
          .delete(locationVerification)
          .where(eq(locationVerification.locationId, input.id));
        return Response.json({ ok: true });
      }

      default:
        throw new HttpError(404, "Không tìm thấy thao tác.");
    }
  } catch (error) {
    if (error instanceof HttpError) {
      return Response.json({ error: error.message }, { status: error.status });
    }
    console.error("App API error", error);
    return Response.json({ error: "Có lỗi xảy ra, vui lòng thử lại." }, { status: 500 });
  }
}
