import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type {
  AppState,
  Contribution,
  Report,
  ReviewInput,
} from "@diemtua/core/lib/app-types";
import type { VerificationStatus } from "@diemtua/core/lib/categories";

export type {
  AppUser,
  Contribution,
  Report,
  StoredReview,
  UserRole,
} from "@diemtua/core/lib/app-types";

export type ReportInput = Omit<Report, "id" | "submittedAt">;
export type ContributionInput = Omit<
  Contribution,
  "id" | "status" | "submittedAt" | "submittedBy"
>;

type Store = AppState & {
  ready: boolean;
  refresh: () => Promise<void>;
  toggleSaved: (id: string) => Promise<void>;
  addReview: (input: ReviewInput) => Promise<void>;
  addContribution: (input: ContributionInput) => Promise<void>;
  addReport: (input: ReportInput) => Promise<void>;
  moderateContribution: (
    id: string,
    status: Contribution["status"],
  ) => Promise<void>;
  setVerification: (locationId: string, status: VerificationStatus) => Promise<void>;
};

const EMPTY_STATE: AppState = {
  user: null,
  locations: [],
  savedIds: [],
  reviews: [],
  myReviews: [],
  contributions: [],
  reports: [],
  users: [],
  verificationOverrides: {},
  articles: [],
};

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

const StoreContext = createContext<Store | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(EMPTY_STATE);
  const [ready, setReady] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const next = await request<AppState>("/api/app/state");
      setState(next);
    } catch (error) {
      console.error("Không tải được dữ liệu ứng dụng", error);
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const store = useMemo<Store>(() => {
    async function mutate(path: string, body: unknown) {
      await request(`/api/app/${path}`, {
        method: "POST",
        body: JSON.stringify(body),
      });
      await refresh();
    }

    return {
      ...state,
      ready,
      refresh,
      toggleSaved: async (id) => {
        if (!state.user) {
          window.location.assign("/account");
          return;
        }
        await mutate("saved", { locationId: id });
      },
      addReview: async (input) => {
        await mutate("reviews", {
          locationId: input.locationId,
          text: input.text,
          anonymous: input.anonymous,
          metrics: input.metrics,
        });
      },
      addContribution: async (input) => {
        await mutate("contributions", input);
      },
      addReport: async (input) => {
        await mutate("reports", input);
      },
      moderateContribution: async (id, status) => {
        await mutate("contributions/moderate", { id, status });
      },
      setVerification: async (locationId, status) => {
        await mutate("verifications", { locationId, status });
      },
    };
  }, [ready, refresh, state]);

  return <StoreContext.Provider value={store}>{children}</StoreContext.Provider>;
}

export function useApp(): Store {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useApp phải được dùng bên trong AppProvider");
  }
  return ctx;
}
