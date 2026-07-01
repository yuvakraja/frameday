import { cookies } from "next/headers";
import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { customAlphabet } from "nanoid";
import { getDb, type UserRow } from "./db";

const newUserId = customAlphabet("23456789abcdefghijkmnpqrstuvwxyz", 12);

export const SESSION_COOKIE = "frameday_session";
const SESSION_DAYS = 30;

export type PublicUser = { id: string; email: string; name: string };

function toPublic(u: UserRow): PublicUser {
  return { id: u.id, email: u.email, name: u.name };
}

// --- password hashing (scrypt) ---

function hashPassword(password: string): string {
  const salt = randomBytes(16);
  const hash = scryptSync(password, salt, 64);
  return `scrypt$${salt.toString("hex")}$${hash.toString("hex")}`;
}

function verifyPassword(password: string, stored: string): boolean {
  const [scheme, saltHex, hashHex] = stored.split("$");
  if (scheme !== "scrypt" || !saltHex || !hashHex) return false;
  const hash = Buffer.from(hashHex, "hex");
  const test = scryptSync(password, Buffer.from(saltHex, "hex"), hash.length);
  return hash.length === test.length && timingSafeEqual(hash, test);
}

// --- users ---

export type SignupResult =
  | { ok: true; user: PublicUser }
  | { ok: false; error: string };

export function signup(
  name: string,
  email: string,
  password: string,
): SignupResult {
  const cleanEmail = email.trim().toLowerCase();
  const cleanName = name.trim().slice(0, 80);
  if (!cleanName) return { ok: false, error: "Please enter your name." };
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(cleanEmail))
    return { ok: false, error: "Please enter a valid email." };
  if (password.length < 8)
    return { ok: false, error: "Password must be at least 8 characters." };

  const exists = getDb()
    .prepare(`SELECT 1 FROM users WHERE email = ?`)
    .get(cleanEmail);
  if (exists) return { ok: false, error: "That email is already registered." };

  const user: UserRow = {
    id: newUserId(),
    email: cleanEmail,
    name: cleanName,
    password_hash: hashPassword(password),
    created_at: Date.now(),
  };
  getDb()
    .prepare(
      `INSERT INTO users (id, email, name, password_hash, created_at)
       VALUES (@id, @email, @name, @password_hash, @created_at)`,
    )
    .run(user);
  return { ok: true, user: toPublic(user) };
}

export function login(email: string, password: string): SignupResult {
  const cleanEmail = email.trim().toLowerCase();
  const user = getDb()
    .prepare(`SELECT * FROM users WHERE email = ?`)
    .get(cleanEmail) as UserRow | undefined;
  if (!user || !verifyPassword(password, user.password_hash))
    return { ok: false, error: "Wrong email or password." };
  return { ok: true, user: toPublic(user) };
}

// --- sessions ---

export function createSession(userId: string): { token: string; expires: Date } {
  const token = randomBytes(32).toString("base64url");
  const now = Date.now();
  const expiresAt = now + SESSION_DAYS * 24 * 60 * 60 * 1000;
  // Opportunistic housekeeping: drop expired rows so the table can't grow
  // unbounded. Cheap because logins are infrequent.
  getDb().prepare(`DELETE FROM sessions WHERE expires_at < ?`).run(now);
  getDb()
    .prepare(
      `INSERT INTO sessions (token, user_id, created_at, expires_at)
       VALUES (?, ?, ?, ?)`,
    )
    .run(token, userId, now, expiresAt);
  return { token, expires: new Date(expiresAt) };
}

export function destroySession(token: string): void {
  getDb().prepare(`DELETE FROM sessions WHERE token = ?`).run(token);
}

/** Resolve the signed-in user from the session cookie, or null. */
export async function currentUser(): Promise<PublicUser | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const row = getDb()
    .prepare(
      `SELECT u.* FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token = ? AND s.expires_at > ?`,
    )
    .get(token, Date.now()) as UserRow | undefined;
  return row ? toPublic(row) : null;
}
