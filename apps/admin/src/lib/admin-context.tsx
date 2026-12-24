import { createContext, useContext } from "react";
import type { AppState, AppUser } from "@diemtua/core/lib/app-types";

export type Feedback = { tone: "success" | "error"; message: string };

export type AdminContextValue = {
  state: AppState;
  user: AppUser;
  refresh: () => Promise<void>;
  setFeedback: (feedback: Feedback | null) => void;
};

export const AdminContext = createContext<AdminContextValue | null>(null);

export function useAdmin(): AdminContextValue {
  const value = useContext(AdminContext);
  if (!value) throw new Error("useAdmin must be used inside the admin layout");
  return value;
}
