import type { AppState, UserRole } from "@diemtua/core/lib/app-types";
import type { Location } from "@diemtua/core/data/locations";
import type { VerificationStatus } from "@diemtua/core/lib/categories";
import type { Article } from "@diemtua/core/lib/knowledge";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    credentials: "same-origin",
    headers: { "content-type": "application/json" },
    ...init,
  });
  const data = (await response.json().catch(() => ({}))) as T & { error?: string };
  if (!response.ok) {
    throw new Error(data.error ?? "Có lỗi xảy ra, vui lòng thử lại.");
  }
  return data;
}

export function fetchState(): Promise<AppState> {
  return request<AppState>("/api/app/state");
}

export async function moderateContribution(
  id: string,
  status: "approved" | "rejected",
): Promise<void> {
  await request("/api/app/contributions/moderate", {
    method: "POST",
    body: JSON.stringify({ id, status }),
  });
}

export async function setVerification(
  locationId: string,
  status: VerificationStatus,
): Promise<void> {
  await request("/api/app/verifications", {
    method: "POST",
    body: JSON.stringify({ locationId, status }),
  });
}

export type UserInput = {
  name: string;
  email: string;
  username: string;
  role: UserRole;
};

export async function createUser(
  input: UserInput & { password: string },
): Promise<void> {
  await request("/api/app/users/create", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export async function updateUser(
  userId: string,
  input: UserInput & { password?: string },
): Promise<void> {
  await request("/api/app/users/update", {
    method: "POST",
    body: JSON.stringify({ userId, ...input }),
  });
}

export async function deleteUser(userId: string): Promise<void> {
  await request("/api/app/users/delete", {
    method: "POST",
    body: JSON.stringify({ userId }),
  });
}

export async function saveArticle(input: Article): Promise<void> {
  await request("/api/app/articles/save", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export async function deleteArticle(slug: string): Promise<void> {
  await request("/api/app/articles/delete", {
    method: "POST",
    body: JSON.stringify({ slug }),
  });
}

export async function saveLocation(input: Location): Promise<void> {
  await request("/api/app/locations/save", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export async function deleteLocation(id: string): Promise<void> {
  await request("/api/app/locations/delete", {
    method: "POST",
    body: JSON.stringify({ id }),
  });
}

export async function setUserRole(
  userId: string,
  role: UserRole,
): Promise<void> {
  await request("/api/app/users/role", {
    method: "POST",
    body: JSON.stringify({ userId, role }),
  });
}
