import { z } from "@hono/zod-openapi";

import {
  contributionStatusSchema,
  verificationStatusSchema,
} from "@diemtua/core/db/validation";

export const categorySchema = z.enum(["medical", "assessment", "special"]).openapi("Category");
export const verificationSchema = verificationStatusSchema.openapi("VerificationStatus");
export const reviewStatusSchema = z.enum(["pending", "published"]).openapi("ReviewStatus");

export const professionalSchema = z
  .object({
    name: z.string(),
    role: z.string(),
    note: z.string().optional(),
  })
  .openapi("Professional");

export const locationSchema = z
  .object({
    id: z.string(),
    name: z.string(),
    categories: z.array(categorySchema),
    address: z.string(),
    district: z.string(),
    lat: z.number(),
    lng: z.number(),
    phone: z.string(),
    website: z.string().optional(),
    hours: z.string(),
    ageMin: z.number(),
    ageMax: z.number(),
    ageLabel: z.string(),
    verification: verificationSchema,
    verifiedAt: z.string(),
    source: z.string(),
    price: z.string(),
    description: z.string(),
    services: z.array(z.string()),
    supportNeeds: z.array(z.string()),
    professionals: z.array(professionalSchema),
  })
  .openapi("Location");

export const reviewMetricsSchema = z
  .object({
    quality: z.number().int().min(1).max(5),
    communication: z.number().int().min(1).max(5),
    environment: z.number().int().min(1).max(5),
    transparency: z.number().int().min(1).max(5),
  })
  .openapi("ReviewMetrics");

export const reviewSchema = z
  .object({
    id: z.string(),
    locationId: z.string(),
    author: z.string(),
    anonymous: z.boolean().optional(),
    date: z.string(),
    overall: z.number(),
    metrics: reviewMetricsSchema,
    text: z.string(),
    providerReply: z.string().optional(),
    status: reviewStatusSchema.optional(),
  })
  .openapi("Review");

export const submissionSchema = z
  .object({
    id: z.string(),
    name: z.string(),
    categories: z.array(categorySchema),
    address: z.string(),
    lat: z.number().nullable(),
    lng: z.number().nullable(),
    phone: z.string(),
    services: z.string(),
    source: z.string(),
    status: z.enum(["pending", "approved", "rejected"]),
    submittedAt: z.string(),
    submittedBy: z.string(),
  })
  .openapi("Submission");

export const reportSchema = z
  .object({
    id: z.string(),
    locationId: z.string(),
    locationName: z.string(),
    reason: z.string(),
    details: z.string(),
    submittedAt: z.string(),
  })
  .openapi("Report");

export const userSchema = z
  .object({
    id: z.string(),
    name: z.string(),
    email: z.email(),
    role: z.enum(["parent", "admin"]),
  })
  .openapi("User");

export const errorSchema = z
  .object({
    error: z.string(),
    issues: z.array(z.unknown()).optional(),
  })
  .openapi("Error");

export const nextCursorSchema = z.string().nullable();

export const locationListSchema = z
  .object({
    data: z.array(locationSchema),
    next_cursor: nextCursorSchema,
  })
  .openapi("LocationList");

export const locationResponseSchema = z
  .object({
    data: locationSchema,
  })
  .openapi("LocationResponse");

export const reviewListSchema = z
  .object({
    data: z.array(reviewSchema),
    next_cursor: nextCursorSchema,
  })
  .openapi("ReviewList");

export const reviewCreatedSchema = z
  .object({
    data: z.object({
      id: z.string(),
      status: reviewStatusSchema,
    }),
  })
  .openapi("ReviewCreated");

export const submissionListSchema = z
  .object({
    data: z.array(submissionSchema),
    next_cursor: nextCursorSchema,
  })
  .openapi("SubmissionList");

export const submissionCreatedSchema = z
  .object({
    data: z.object({
      id: z.string(),
      status: z.literal("pending"),
    }),
  })
  .openapi("SubmissionCreated");

export const submissionModeratedSchema = z
  .object({
    data: z.object({
      id: z.string(),
      status: contributionStatusSchema,
    }),
  })
  .openapi("SubmissionModerated");

export const reportListSchema = z
  .object({
    data: z.array(reportSchema),
    next_cursor: nextCursorSchema,
  })
  .openapi("ReportList");

export const reportCreatedSchema = z
  .object({
    data: z.object({
      id: z.string(),
    }),
  })
  .openapi("ReportCreated");

export const verificationResponseSchema = z
  .object({
    data: z.object({
      locationId: z.string(),
      status: verificationSchema,
    }),
  })
  .openapi("VerificationResponse");

export const userResponseSchema = z
  .object({
    data: userSchema,
  })
  .openapi("UserResponse");

export const serviceInfoSchema = z
  .object({
    name: z.string(),
    version: z.string(),
    docs: z.string(),
    openapi: z.string(),
  })
  .openapi("ServiceInfo");

export const healthSchema = z
  .object({
    ok: z.literal(true),
  })
  .openapi("Health");

export const idParamsSchema = z.object({
  id: z
    .string()
    .min(1)
    .openapi({
      param: { name: "id", in: "path" },
      example: "anh-duong",
    }),
});

export const listLocationsQuerySchema = z.object({
  category: z
    .enum(["medical", "assessment", "special"])
    .optional()
    .openapi({ param: { name: "category", in: "query" } }),
  verification: z
    .enum(["verified", "unverified", "outdated"])
    .optional()
    .openapi({ param: { name: "verification", in: "query" } }),
  q: z
    .string()
    .trim()
    .max(100)
    .optional()
    .openapi({ param: { name: "q", in: "query" } }),
  limit: z.coerce
    .number()
    .int()
    .min(1)
    .max(100)
    .optional()
    .openapi({ param: { name: "limit", in: "query" } }),
  cursor: z
    .string()
    .max(200)
    .optional()
    .openapi({ param: { name: "cursor", in: "query" } }),
});

export const listSubmissionsQuerySchema = z.object({
  status: z
    .enum(["pending", "approved", "rejected"])
    .optional()
    .openapi({ param: { name: "status", in: "query" } }),
});

export const listReviewsQuerySchema = z.object({
  status: z
    .enum(["pending", "published"])
    .optional()
    .openapi({ param: { name: "status", in: "query" } }),
});

export const submissionModerationInputSchema = z
  .object({
    status: contributionStatusSchema,
  })
  .openapi("SubmissionModerationInput");

export const verificationInputSchema = z
  .object({
    status: verificationSchema,
  })
  .openapi("VerificationInput");
