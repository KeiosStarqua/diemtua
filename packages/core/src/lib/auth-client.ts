import { createAuthClient } from "better-auth/react";
import { usernameClient } from "better-auth/client/plugins";

export const authClient = createAuthClient({
  plugins: [usernameClient({ displayUsername: false })],
});

export async function signInWithIdentifier(identifier: string, password: string) {
  const value = identifier.trim();
  return value.includes("@")
    ? authClient.signIn.email({ email: value, password })
    : authClient.signIn.username({ username: value, password });
}
