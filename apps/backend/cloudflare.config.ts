import { bindings, defineConfig } from "cf/config";

const PRODUCTION_URL = "https://diemtua-api.diemtua.workers.dev";

export default defineConfig(({ mode }) => ({
  accountId: "9b8a920ea27540caef2d39378aefd1fb",
  worker: {
    name: "diemtua-api",
    compatibilityDate: "2026-12-24",
    entrypoint: "src/worker.ts",
    env: {
      DB: bindings.d1({
        id: "1e44889c-1b6f-4acb-b6ec-a533e74fbaca",
        name: "diemtua-db",
      }),
      BETTER_AUTH_SECRET: bindings.secret(),
      BETTER_AUTH_URL: bindings.text(
        mode === "development" ? "http://localhost:3002" : PRODUCTION_URL,
      ),
      CORS_ORIGINS: bindings.text(
        mode === "development"
          ? "http://localhost:3000,http://localhost:3001"
          : "https://diemtua-web.diemtua.workers.dev,https://diemtua-admin.diemtua.workers.dev,https://diemtua.taquangkhoi.com",
      ),
    },
    observability: {
      enabled: true,
      logs: {
        enabled: true,
      },
      traces: {
        enabled: true,
        headSamplingRate: 0.05,
      },
      issues: {
        enabled: true,
      },
    },
  },
}));
