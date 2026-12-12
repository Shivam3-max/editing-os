import "server-only";
import mysql, { type Pool, type RowDataPacket, type ResultSetHeader } from "mysql2/promise";

/* One MySQL pool for the whole app. DATABASE_URL = mysql://user:pass@host:3306/dbname
   Tables are created on first use, so a fresh Hostinger database needs no manual setup. */

const g = globalThis as unknown as { __eosPool?: Pool; __eosReady?: Promise<void> };

function pool(): Pool {
  if (!g.__eosPool) {
    const raw = process.env.DATABASE_URL;
    if (!raw) throw new Error("DATABASE_URL is not set");
    // Node can resolve "localhost" to IPv6 ::1, which a Hostinger MySQL user isn't granted from.
    const url = raw.replace(/@localhost(?=[:/]|$)/, "@127.0.0.1");
    g.__eosPool = mysql.createPool({ uri: url, connectionLimit: 5, waitForConnections: true, timezone: "Z", dateStrings: false });
    // Store every timestamp in UTC (CURRENT_TIMESTAMP included), whatever the server's own time zone is.
    g.__eosPool.on("connection", (c) => { c.query("SET time_zone = '+00:00'"); });
  }
  return g.__eosPool;
}

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS members (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    phone VARCHAR(16) NOT NULL UNIQUE,
    email VARCHAR(190) NOT NULL,
    pass_hash VARCHAR(255) NOT NULL,
    status ENUM('pending','paid','blocked') NOT NULL DEFAULT 'pending',
    paid_at DATETIME NULL,
    last_login_at DATETIME NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX (status)
  ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS payments (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    member_id INT UNSIGNED NOT NULL,
    order_id VARCHAR(64) NOT NULL UNIQUE,
    payment_id VARCHAR(64) NULL UNIQUE,
    amount INT UNSIGNED NOT NULL,
    status ENUM('created','paid','failed','refunded') NOT NULL DEFAULT 'created',
    method VARCHAR(32) NULL,
    source VARCHAR(16) NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX (member_id)
  ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS sessions (
    token_hash CHAR(64) NOT NULL PRIMARY KEY,
    member_id INT UNSIGNED NOT NULL,
    expires_at DATETIME NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX (member_id)
  ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
];

async function ready() {
  g.__eosReady ??= (async () => {
    for (const s of SCHEMA) await pool().query(s);
    // Tables made before refunds were handled: add the 'refunded' payment status.
    const [c] = await pool().query<RowDataPacket[]>("SELECT COLUMN_TYPE AS t FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'payments' AND COLUMN_NAME = 'status'");
    if (c[0] && !String(c[0].t).includes("'refunded'")) await pool().query("ALTER TABLE payments MODIFY status ENUM('created','paid','failed','refunded') NOT NULL DEFAULT 'created'");
  })().catch((e) => { g.__eosReady = undefined; throw e; });
  return g.__eosReady;
}

export async function rows<T>(sql: string, params: unknown[] = []): Promise<T[]> {
  await ready();
  const [r] = await pool().query<RowDataPacket[]>(sql, params);
  return r as T[];
}

export async function one<T>(sql: string, params: unknown[] = []): Promise<T | null> {
  return (await rows<T>(sql, params))[0] ?? null;
}

export async function exec(sql: string, params: unknown[] = []): Promise<ResultSetHeader> {
  await ready();
  const [r] = await pool().query<ResultSetHeader>(sql, params);
  return r;
}

export type Member = { id: number; name: string; phone: string; email: string; pass_hash: string; status: "pending" | "paid" | "blocked"; paid_at: Date | null; last_login_at: Date | null; created_at: Date };
export type Payment = { id: number; member_id: number; order_id: string; payment_id: string | null; amount: number; status: "created" | "paid" | "failed" | "refunded"; method: string | null; source: string | null; created_at: Date };
