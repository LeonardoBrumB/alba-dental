import "server-only";
import { createClient, type Client } from "@libsql/client";
import { createHash, createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { mkdirSync } from "node:fs";

// Local: file data/booking.db. Online: a Turso database (TURSO_DATABASE_URL, TURSO_AUTH_TOKEN).
export type NewBooking = {
  candidates: string[]; // people who could take it, in order of preference
  service: string; date: string; start: number; minutes: number;
  how: string; name: string; email: string; phone: string; note: string;
};
export type Booking = Omit<NewBooking, "candidates"> & { id: number; person: string; status: string };

const g = globalThis as unknown as { __booking?: Promise<Client> };

async function init() {
  if (process.env.VERCEL && !process.env.TURSO_DATABASE_URL) throw new Error("Missing TURSO_DATABASE_URL");
  if (!process.env.TURSO_DATABASE_URL) mkdirSync("data", { recursive: true });
  const c = createClient({ url: process.env.TURSO_DATABASE_URL || "file:data/booking.db", authToken: process.env.TURSO_AUTH_TOKEN });
  await c.batch([
    `CREATE TABLE IF NOT EXISTS bookings (id INTEGER PRIMARY KEY, ref TEXT NOT NULL UNIQUE, person TEXT NOT NULL, service TEXT NOT NULL, date TEXT NOT NULL, start INTEGER NOT NULL, minutes INTEGER NOT NULL, how TEXT NOT NULL, name TEXT NOT NULL, email TEXT NOT NULL, phone TEXT NOT NULL, note TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'active', created INTEGER NOT NULL)`,
    `CREATE TABLE IF NOT EXISTS hits (key TEXT PRIMARY KEY, n INTEGER NOT NULL, first INTEGER NOT NULL)`,
    `CREATE TABLE IF NOT EXISTS owner (id INTEGER PRIMARY KEY CHECK (id=1), salt TEXT NOT NULL, pw TEXT NOT NULL, env TEXT NOT NULL, epoch INTEGER NOT NULL)`,
  ], "write");
  return c;
}
const db = () => (g.__booking ??= init().catch((e) => { g.__booking = undefined; throw e; }));

const hash = (v: string) => createHash("sha256").update(v).digest("hex");
const now = () => Math.floor(Date.now() / 1000);

/** Atomically counts one attempt in the window and tells whether it is still allowed. */
export async function allow(key: string, max: number, windowSeconds: number) {
  const t = now();
  const r = await (await db()).execute({
    sql: "INSERT INTO hits (key,n,first) VALUES (?,1,?) ON CONFLICT(key) DO UPDATE SET n=CASE WHEN excluded.first-first>? THEN 1 ELSE n+1 END, first=CASE WHEN excluded.first-first>? THEN excluded.first ELSE first END RETURNING n",
    args: [key, t, windowSeconds, windowSeconds],
  });
  return Number(r.rows[0].n) <= max;
}

/** Old data is deleted: nothing is kept more than 30 days after the visit. */
async function purge(today: string) {
  const limit = new Date(Date.parse(today) - 30 * 86400000).toISOString().slice(0, 10);
  await (await db()).execute({ sql: "DELETE FROM bookings WHERE date < ?", args: [limit] });
  await (await db()).execute({ sql: "DELETE FROM hits WHERE first < ?", args: [now() - 86400] }); // attempt counters hold IP addresses
}

export async function busy(today: string) {
  const r = await (await db()).execute({ sql: "SELECT person,date,start,minutes FROM bookings WHERE status='active' AND date>=?", args: [today] });
  return r.rows.map((x) => ({ person: String(x.person), date: String(x.date), start: Number(x.start), minutes: Number(x.minutes) }));
}

export async function create(b: NewBooking, today: string): Promise<{ ref: string; person: string } | "taken" | "full"> {
  const c = await db();
  await purge(today);
  const count = await c.execute({ sql: "SELECT COUNT(*) total, SUM(email=?) mine FROM bookings WHERE status='active' AND date>=?", args: [b.email, today] });
  if (Number(count.rows[0].total) >= 300 || Number(count.rows[0].mine ?? 0) >= 3) return "full";
  const ref = randomBytes(12).toString("hex");
  for (const person of b.candidates) {
    // a single statement, so two people can never take the same time
    const r = await c.execute({
      sql: `INSERT INTO bookings (ref,person,service,date,start,minutes,how,name,email,phone,note,created)
            SELECT ?,?,?,?,?,?,?,?,?,?,?,? WHERE NOT EXISTS
            (SELECT 1 FROM bookings WHERE status='active' AND person=? AND date=? AND start < ? AND start+minutes > ?) RETURNING id`,
      args: [hash(ref), person, b.service, b.date, b.start, b.minutes, b.how, b.name, b.email, b.phone, b.note, now(), person, b.date, b.start + b.minutes, b.start],
    });
    if (r.rows.length) return { ref, person };
  }
  return "taken";
}

const toBooking = (x: Record<string, unknown>) => ({
  id: Number(x.id), person: String(x.person), service: String(x.service), date: String(x.date), start: Number(x.start), minutes: Number(x.minutes),
  how: String(x.how), name: String(x.name), email: String(x.email), phone: String(x.phone), note: String(x.note), status: String(x.status),
}) satisfies Booking;

export async function byRef(ref: string) {
  const r = await (await db()).execute({ sql: "SELECT * FROM bookings WHERE ref=?", args: [hash(ref)] });
  return r.rows[0] ? toBooking(r.rows[0] as unknown as Record<string, unknown>) : null;
}
export async function upcoming(today: string) {
  const r = await (await db()).execute({ sql: "SELECT * FROM bookings WHERE date>=? ORDER BY date,start", args: [today] });
  return r.rows.map((x) => toBooking(x as unknown as Record<string, unknown>));
}
export async function cancel(id: number) {
  await (await db()).execute({ sql: "UPDATE bookings SET status='cancelled' WHERE id=?", args: [id] });
}

// ---- owner panel: first password comes from the environment; once changed, only its scrypt hash is stored ----
export const ADMIN_COOKIE = "owner_session";
export const MIN_PASSWORD = 12;
const same = (a: string, b: string) => timingSafeEqual(Buffer.from(hash(a)), Buffer.from(hash(b)));
const derive = (pw: string, salt: string) => scryptSync(pw, salt, 32).toString("hex");
export const adminReady = () => (process.env.ADMIN_PASSWORD?.length ?? 0) >= MIN_PASSWORD;

async function ownerRow() {
  const r = (await (await db()).execute("SELECT salt,pw,env,epoch FROM owner WHERE id=1")).rows[0];
  return r ? { salt: String(r.salt), pw: String(r.pw), env: String(r.env), epoch: Number(r.epoch) } : null;
}
export async function checkAdminPassword(pw: string) {
  if (!adminReady()) return false;
  const row = await ownerRow();
  // a new ADMIN_PASSWORD in the hosting panel is the way back in when the password is forgotten
  if (!row || row.env !== derive(process.env.ADMIN_PASSWORD!, row.salt)) return same(pw, process.env.ADMIN_PASSWORD!);
  return same(derive(pw, row.salt), row.pw);
}
/** Raising the epoch ends every session that was opened before. */
export async function changePassword(next: string, signOutOthers: boolean) {
  const epoch = ((await ownerRow())?.epoch ?? 0) + (signOutOthers ? 1 : 0);
  const salt = randomBytes(16).toString("hex");
  await (await db()).execute({
    sql: "INSERT INTO owner (id,salt,pw,env,epoch) VALUES (1,?,?,?,?) ON CONFLICT(id) DO UPDATE SET salt=excluded.salt, pw=excluded.pw, env=excluded.env, epoch=excluded.epoch",
    args: [salt, derive(next, salt), derive(process.env.ADMIN_PASSWORD!, salt), epoch],
  });
}
const sign = (exp: number, epoch: number) => createHmac("sha256", process.env.ADMIN_PASSWORD!).update(`${exp}.${epoch}`).digest("hex");
export async function newSession() {
  const exp = now() + 8 * 3600;
  return `${exp}.${sign(exp, (await ownerRow())?.epoch ?? 0)}`;
}
export async function validSession(value: string | undefined) {
  if (!value || !adminReady()) return false;
  const [exp, mac] = value.split(".");
  if (!(Number(exp) > now()) || !mac || !same(mac, sign(Number(exp), (await ownerRow())?.epoch ?? 0))) return false;
  return !(await (await db()).execute({ sql: "SELECT 1 FROM hits WHERE key=?", args: [`out:${hash(value)}`] })).rows.length;
}
/** Signing out also ends the session on the server, so a copied cookie stops working. */
export async function endSession(value: string | undefined) {
  if (await validSession(value)) await allow(`out:${hash(value!)}`, 1, 86400);
}

/** Optional e-mail to the business (never to the address a visitor typed). */
export async function notifyOwner(subject: string, text: string) {
  const key = process.env.RESEND_API_KEY, from = process.env.NOTIFY_FROM, to = process.env.NOTIFY_EMAIL;
  if (!key || !from || !to) return;
  await fetch("https://api.resend.com/emails", {
    method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to: [to], subject, text }), signal: AbortSignal.timeout(5000),
  }).catch(() => {});
}

// ---- request helpers ----
export const clientIp = (req: Request) => (req.headers.get("x-forwarded-for")?.split(",")[0] ?? "local").trim().slice(0, 64);
/** Only JSON sent by our own pages is accepted. */
export async function readJson(req: Request): Promise<Record<string, unknown> | null> {
  const origin = req.headers.get("origin");
  if (origin && (!URL.canParse(origin) || new URL(origin).host !== req.headers.get("host"))) return null;
  if (!req.headers.get("content-type")?.startsWith("application/json")) return null;
  const raw = await req.text();
  if (raw.length > 4000) return null;
  try { const v = JSON.parse(raw); return v && typeof v === "object" ? v : null; } catch { return null; }
}
