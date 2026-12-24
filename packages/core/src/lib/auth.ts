import { env } from "cloudflare:workers";
import { tanstackStartCookies } from "better-auth/tanstack-start";

import { db } from "../db";
import { createAuth } from "./auth-factory";

export const auth = createAuth({
  db,
  secret: env.BETTER_AUTH_SECRET,
  baseURL: env.BETTER_AUTH_URL,
  trustedOrigins: env.TRUSTED_ORIGINS?.split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
  plugins: [tanstackStartCookies()],
});
