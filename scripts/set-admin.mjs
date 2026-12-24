import { execFileSync } from "node:child_process";
import { randomBytes, randomUUID, scryptSync } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";

const DB_ID = "1e44889c-1b6f-4acb-b6ec-a533e74fbaca";
const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const webDir = path.join(repoRoot, "apps/web");

const args = process.argv.slice(2);
const passwordOnly = args.includes("--password-only");
const [emailArg, passwordArg] = args.filter((arg) => arg !== "--password-only");
const email = (emailArg ?? "").trim().toLowerCase();
const password = passwordArg ?? "";

if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !password) {
  console.error("Usage: node scripts/set-admin.mjs <email> <password> [--password-only]");
  process.exit(1);
}

const sql = (value) => `'${String(value).replaceAll("'", "''")}'`;

function query(statement) {
  const out = execFileSync(
    "pnpm",
    ["exec", "cf", "d1", "query", DB_ID, "--sql", statement],
    { cwd: webDir, encoding: "utf8", stdio: ["ignore", "pipe", "inherit"] },
  );
  const parsed = JSON.parse(out);
  if (!parsed.every((entry) => entry.success)) {
    throw new Error(`D1 query failed: ${out}`);
  }
  return parsed.flatMap((entry) => entry.results ?? []);
}

// Matches Better Auth's scrypt format: `<salt-hex>:<key-hex>`.
function hashPassword(value) {
  const salt = randomBytes(16).toString("hex");
  const key = scryptSync(value.normalize("NFKC"), salt, 64, {
    N: 16384,
    r: 16,
    p: 1,
    maxmem: 128 * 16384 * 16 * 2,
  });
  return `${salt}:${key.toString("hex")}`;
}

const [existing] = query(`SELECT id FROM user WHERE email = ${sql(email)}`);
if (!existing && passwordOnly) {
  console.error(`No account found for ${email}`);
  process.exit(1);
}

const now = Date.now();
let userId = existing?.id;
if (!userId) {
  userId = randomUUID();
  query(
    `INSERT INTO user (id, name, email, emailVerified, role, createdAt, updatedAt) ` +
      `VALUES (${sql(userId)}, 'Admin', ${sql(email)}, 1, 'admin', ${now}, ${now})`,
  );
} else if (!passwordOnly) {
  query(
    `UPDATE user SET role = 'admin', emailVerified = 1, updatedAt = ${now} WHERE id = ${sql(userId)}`,
  );
}

const hash = hashPassword(password);
const [account] = query(
  `SELECT id FROM account WHERE userId = ${sql(userId)} AND providerId = 'credential'`,
);
if (account) {
  query(`UPDATE account SET password = ${sql(hash)}, updatedAt = ${now} WHERE id = ${sql(account.id)}`);
} else {
  query(
    `INSERT INTO account (id, accountId, providerId, userId, password, createdAt, updatedAt) ` +
      `VALUES (${sql(randomUUID())}, ${sql(userId)}, 'credential', ${sql(userId)}, ${sql(hash)}, ${now}, ${now})`,
  );
}

console.log(`Admin ready: ${email} (role=admin, password updated)`);
