import { defineConfig } from "cf/config";

export default defineConfig({
  accountId: "9b8a920ea27540caef2d39378aefd1fb",
  worker: {
    name: "diemtua-web",
    compatibilityDate: "2026-12-24",
    entrypoint: "@tanstack/react-start/server-entry",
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
});
