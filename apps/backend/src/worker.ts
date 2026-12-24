import { drizzle } from "drizzle-orm/d1";

import { createAuth } from "@diemtua/core/auth/create";
import * as schema from "@diemtua/core/db/schema";

import { createApp } from "./app";
import { parseOrigins, type Db, type Runtime } from "./runtime";

export type BackendEnv = {
  DB: D1Database;
  BETTER_AUTH_SECRET: string;
  BETTER_AUTH_URL: string;
  CORS_ORIGINS?: string;
};

const runtimes = new WeakMap<object, Runtime>();
const apps = new WeakMap<Runtime, ReturnType<typeof createApp>>();

function appFor(env: BackendEnv) {
  let runtime = runtimes.get(env);
  if (!runtime) {
    const db = drizzle(env.DB, { schema }) as unknown as Db;
    const trustedOrigins = parseOrigins(env.CORS_ORIGINS);
    runtime = {
      db,
      auth: createAuth({
        db,
        secret: env.BETTER_AUTH_SECRET,
        baseURL: env.BETTER_AUTH_URL,
        trustedOrigins,
      }),
      trustedOrigins,
    };
    runtimes.set(env, runtime);
  }
  let app = apps.get(runtime);
  if (!app) {
    app = createApp(runtime);
    apps.set(runtime, app);
  }
  return app;
}

export default {
  fetch(request: Request, env: BackendEnv) {
    return appFor(env).fetch(request);
  },
};
