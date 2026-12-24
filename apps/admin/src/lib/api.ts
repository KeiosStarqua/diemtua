import type { AppState } from "@diemtua/core/lib/app-types";
import type { VerificationStatus } from "@diemtua/core/lib/categories";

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

export async function setUserRole(
  userId: string,
  role: "parent" | "admin",
): Promise<void> {
  await request("/api/app/users/role", {
    method: "POST",
    body: JSON.stringify({ userId, role }),
  });
}
