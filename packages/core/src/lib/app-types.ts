import type { Review, ReviewMetrics, Location } from "../data/locations";
import type { Category, VerificationStatus } from "./categories";

import type { Article } from "./knowledge";

export type UserRole = "parent" | "admin";

export type AppUser = {
  id: string;
  name: string;
  email: string;
  username: string | null;
  role: UserRole;
};

export type ManagedUser = {
  id: string;
  name: string;
  email: string;
  username: string | null;
  role: UserRole;
  createdAt: string;
};

export type StoredReview = Review & {
  userId?: string;
  status: "pending" | "published";
};

export type Contribution = {
  id: string;
  name: string;
  categories: Category[];
  address: string;
  lat: number | null;
  lng: number | null;
  phone: string;
  services: string;
  source: string;
  status: "pending" | "approved" | "rejected";
  submittedAt: string;
  submittedBy: string;
};

export type Report = {
  id: string;
  locationId: string;
  locationName: string;
  reason: string;
  details: string;
  submittedAt: string;
};

export type ReviewInput = {
  locationId: string;
  overall: number;
  metrics: ReviewMetrics;
  text: string;
  anonymous: boolean;
};

export type AppState = {
  user: AppUser | null;
  locations: Location[];
  savedIds: string[];
  reviews: StoredReview[];
  myReviews: StoredReview[];
  contributions: Contribution[];
  reports: Report[];
  users: ManagedUser[];
  verificationOverrides: Record<string, VerificationStatus>;
  articles: Article[];
};
