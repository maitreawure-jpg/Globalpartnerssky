import { createHash, randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";

const KEY_BYTES = 64;
const SESSION_DURATION_MS = 30 * 24 * 60 * 60 * 1000;

export const PASSWORD_RULE = /^(?=.*\p{L})(?=.*\d).{8,128}$/u;

export function databaseErrorCode(error: unknown): string | undefined {
  let current: unknown = error;
  for (let depth = 0; depth < 4 && current && typeof current === "object"; depth += 1) {
    const value = current as { code?: unknown; cause?: unknown };
    if (typeof value.code === "string") return value.code;
    current = value.cause;
  }
  return undefined;
}

function databaseErrorMessage(error: unknown): string {
  let current: unknown = error;
  for (let depth = 0; depth < 4 && current && typeof current === "object"; depth += 1) {
    const value = current as { message?: unknown; cause?: unknown };
    if (typeof value.message === "string" && value.message) return value.message.toLowerCase();
    current = value.cause;
  }
  return "";
}

export function databaseFailureKind(error: unknown): string {
  const code = databaseErrorCode(error);
  if (code === "42P01") return "missing-table";
  if (code === "42501") return "database-permissions";
  if (code === "28P01") return "database-authentication";
  const message = databaseErrorMessage(error);
  if (/relation .* does not exist/.test(message)) return "missing-table";
  if (/permission denied/.test(message)) return "database-permissions";
  if (/password authentication failed/.test(message)) return "database-authentication";
  if (/enotfound|eai_again/.test(message)) return "database-dns";
  if (/econnrefused/.test(message)) return "database-connection-refused";
  if (/timeout|etimedout/.test(message)) return "database-timeout";
  if (/ssl|certificate/.test(message)) return "database-tls";
  return "database-query-failed";
}

function deriveKey(password: string, salt: Buffer, length: number): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scryptCallback(password, salt, length, { N: 1 << 15, r: 8, p: 1, maxmem: 64 * 1024 * 1024 }, (error, key) => {
      if (error) reject(error);
      else resolve(key);
    });
  });
}

export function hashSessionToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const key = await deriveKey(password, salt, KEY_BYTES);
  return `scrypt$32768$8$1$${salt.toString("base64url")}$${key.toString("base64url")}`;
}

export async function verifyPassword(password: string, encoded: string): Promise<boolean> {
  const [algorithm, n, r, p, saltText, keyText] = encoded.split("$");
  if (algorithm !== "scrypt" || n !== "32768" || r !== "8" || p !== "1" || !saltText || !keyText) return false;
  try {
    const salt = Buffer.from(saltText, "base64url");
    const expected = Buffer.from(keyText, "base64url");
    if (expected.length !== KEY_BYTES) return false;
    const actual = await deriveKey(password, salt, expected.length);
    return timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}

export function createSessionToken(): string {
  return randomBytes(32).toString("base64url");
}

export function sessionExpiry(): Date {
  return new Date(Date.now() + SESSION_DURATION_MS);
}
