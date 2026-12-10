import "server-only";
import { createHash, randomBytes, scrypt as _scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import { exec, one, type Member } from "./db";

const scrypt = promisify(_scrypt) as (pw: string, salt: Buffer, len: number) => Promise<Buffer>;
export const COOKIE = "eos_session";
const DAYS = 60;

/* ---------- passwords ---------- */
export async function hashPassword(pw: string) {
  const salt = randomBytes(16);
  const key = await scrypt(pw, salt, 64);
  return `scrypt$${salt.toString("base64")}$${key.toString("base64")}`;
}
export async function checkPassword(pw: string, stored: string) {
  const [alg, s, k] = stored.split("$");
  if (alg !== "scrypt" || !s || !k) return false;
  const want = Buffer.from(k, "base64");
  const got = await scrypt(pw, Buffer.from(s, "base64"), want.length);
  return got.length === want.length && timingSafeEqual(got, want);
}

/* ---------- input checks ---------- */
export function normPhone(raw: string) {
  let d = String(raw ?? "").replace(/\D/g, "");
  if (d.length === 12 && d.startsWith("91")) d = d.slice(2);
  if (d.length === 11 && d.startsWith("0")) d = d.slice(1);
  return d.length >= 10 && d.length <= 15 ? d : null;
}
export const normEmail = (e: string) => {
  const x = String(e ?? "").trim().toLowerCase();
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(x) && x.length <= 190 ? x : null;
};

/* ---------- sessions ---------- */
const sha = (t: string) => createHash("sha256").update(t).digest("hex");

export async function startSession(memberId: number) {
  const token = randomBytes(32).toString("base64url");
  const expires = new Date(Date.now() + DAYS * 864e5);
  await exec("INSERT INTO sessions (token_hash, member_id, expires_at) VALUES (?,?,?)", [sha(token), memberId, expires]);
  await exec("UPDATE members SET last_login_at = UTC_TIMESTAMP() WHERE id = ?", [memberId]);
  (await cookies()).set(COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", expires });
}

export async function endSession() {
  const c = await cookies();
  const t = c.get(COOKIE)?.value;
  if (t) await exec("DELETE FROM sessions WHERE token_hash = ?", [sha(t)]);
  c.delete(COOKIE);
}

/** The logged-in member, or null. Never trusts the cookie without the database. */
export async function currentMember(): Promise<Member | null> {
  const t = (await cookies()).get(COOKIE)?.value;
  if (!t) return null;
  return one<Member>(
    "SELECT m.* FROM sessions s JOIN members m ON m.id = s.member_id WHERE s.token_hash = ? AND s.expires_at > UTC_TIMESTAMP() AND m.status <> 'blocked'",
    [sha(t)],
  );
}

export async function paidMember() {
  const m = await currentMember();
  return m && m.status === "paid" ? m : null;
}

export function isAdminPhone(phone: string) {
  const list = (process.env.ADMIN_PHONES ?? "").split(",").map((x) => normPhone(x)).filter(Boolean);
  return list.includes(phone);
}
export function isAdmin(m: Member | null) {
  return !!m && isAdminPhone(m.phone);
}
/** Owner accounts (ADMIN_PHONES) never need to pay. */
export async function unlockIfAdmin(m: { id: number; phone: string; status: string }) {
  if (m.status === "pending" && isAdminPhone(m.phone)) {
    await exec("UPDATE members SET status='paid', paid_at=COALESCE(paid_at, UTC_TIMESTAMP()) WHERE id=?", [m.id]);
    return "paid";
  }
  return m.status;
}

/* ---------- simple brute-force guard (per server process) ---------- */
const hits = new Map<string, { n: number; t: number }>();
export function tooMany(key: string, max = 8, windowMs = 10 * 60e3) {
  const now = Date.now();
  const h = hits.get(key);
  if (!h || now - h.t > windowMs) { hits.set(key, { n: 1, t: now }); return false; }
  h.n += 1;
  return h.n > max;
}

export function clientIp(req: Request) {
  return req.headers.get("x-forwarded-for")?.split(",")[0].trim() || req.headers.get("x-real-ip") || "local";
}

export const publicMember = (m: Member) => ({ id: m.id, name: m.name, phone: m.phone, email: m.email, status: m.status });
