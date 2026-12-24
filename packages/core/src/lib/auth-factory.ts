import type { BetterAuthOptions } from "better-auth";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { username } from "better-auth/plugins";

import * as schema from "../db/schema";

type AuthDb = Parameters<typeof drizzleAdapter>[0];

export type CreateAuthOptions = {
  db: AuthDb;
  secret: string;
  baseURL: string;
  trustedOrigins?: string[];
  plugins?: BetterAuthOptions["plugins"];
};

export function createAuth(options: CreateAuthOptions) {
  return betterAuth({
    database: drizzleAdapter(options.db, { provider: "sqlite", schema }),
    secret: options.secret,
    baseURL: options.baseURL,
    trustedOrigins: options.trustedOrigins,
    emailAndPassword: {
      enabled: true,
    },
    user: {
      additionalFields: {
        role: {
          type: "string",
          required: false,
          defaultValue: "parent",
          input: false,
        },
      },
    },
    advanced: {
      ipAddress: {
        ipAddressHeaders: ["cf-connecting-ip"],
      },
    },
    plugins: [username({ displayUsername: false }), ...(options.plugins ?? [])],
  });
}
