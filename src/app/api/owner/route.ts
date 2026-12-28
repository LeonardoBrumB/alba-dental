import { cookies } from "next/headers";
import { ADMIN_COOKIE, adminReady, allow, cancel, checkAdminPassword, clientIp, newSession, readJson, upcoming, validSession } from "@/lib/store";
import { TIME_ZONE, personName, serviceName } from "@/lib/rules";
import { prettyTime, wallNow } from "@/lib/time";

const no = (error: string, status: number) => Response.json({ error }, { status });

export async function GET() {
  if (!validSession((await cookies()).get(ADMIN_COOKIE)?.value)) return no("Sign in.", 401);
  const list = await upcoming(wallNow(TIME_ZONE).today);
  return Response.json({ list: list.map((b) => ({ ...b, personName: personName(b.person), serviceName: serviceName(b.service), time: prettyTime(b.start) })) }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(req: Request) {
  const v = await readJson(req);
  if (!v) return no("Invalid request.", 400);
  const jar = await cookies();
  if (v.action === "login") {
    if (!adminReady()) return no("The owner panel is not set up.", 503);
    if (!(await allow(`owner:${clientIp(req)}`, 5, 600))) return no("Too many attempts. Please wait 10 minutes.", 429);
    if (!checkAdminPassword(String(v.password ?? "").slice(0, 200))) return no("Wrong password.", 401);
    jar.set(ADMIN_COOKIE, newSession(), { httpOnly: true, sameSite: "strict", secure: !!process.env.VERCEL, path: "/", maxAge: 8 * 3600 });
    return Response.json({ ok: true });
  }
  if (v.action === "logout") { jar.delete(ADMIN_COOKIE); return Response.json({ ok: true }); }
  if (!validSession(jar.get(ADMIN_COOKIE)?.value)) return no("Sign in.", 401);
  if (v.action === "cancel" && Number.isInteger(v.id)) { await cancel(Number(v.id)); return Response.json({ ok: true }); }
  return no("Invalid request.", 400);
}
