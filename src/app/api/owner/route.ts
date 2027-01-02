import { cookies } from "next/headers";
import { ADMIN_COOKIE, MIN_PASSWORD, adminReady, allow, cancel, changePassword, checkAdminPassword, clientIp, endSession, newSession, readJson, upcoming, validSession } from "@/lib/store";
import { TIME_ZONE, personName, serviceName } from "@/lib/rules";
import { prettyTime, wallNow } from "@/lib/time";

const no = (error: string, status: number) => Response.json({ error }, { status });

export async function GET() {
  if (!(await validSession((await cookies()).get(ADMIN_COOKIE)?.value))) return no("Sign in.", 401);
  const { today } = wallNow(TIME_ZONE);
  const list = await upcoming(today);
  return Response.json({ today, list: list.map((b) => ({ ...b, personName: personName(b.person), serviceName: serviceName(b.service), time: prettyTime(b.start) })) }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(req: Request) {
  const v = await readJson(req);
  if (!v) return no("Invalid request.", 400);
  const jar = await cookies();
  const signIn = async () => jar.set(ADMIN_COOKIE, await newSession(), { httpOnly: true, sameSite: "strict", secure: !!process.env.VERCEL, path: "/", maxAge: 8 * 3600 });
  if (v.action === "login") {
    if (!adminReady()) return no("The owner panel is not set up.", 503);
    if (!(await allow(`owner:${clientIp(req)}`, 5, 600))) return no("Too many attempts. Please wait 10 minutes.", 429);
    if (!(await checkAdminPassword(String(v.password ?? "").slice(0, 200)))) return no("Wrong password.", 401);
    await signIn();
    return Response.json({ ok: true });
  }
  if (v.action === "logout") { await endSession(jar.get(ADMIN_COOKIE)?.value); jar.delete(ADMIN_COOKIE); return Response.json({ ok: true }); }
  if (!(await validSession(jar.get(ADMIN_COOKIE)?.value))) return no("Sign in.", 401);
  if (v.action === "password") {
    if (!(await allow(`pw:${clientIp(req)}`, 5, 600))) return no("Too many attempts. Please wait 10 minutes.", 429);
    const current = String(v.current ?? "").slice(0, 200), next = String(v.next ?? "");
    if (!(await checkAdminPassword(current))) return no("Your current password is wrong.", 400);
    if (next.length < MIN_PASSWORD || next.length > 200) return no(`Use at least ${MIN_PASSWORD} characters.`, 400);
    if (next === current) return no("Choose a password different from the current one.", 400);
    await changePassword(next, v.others === true);
    await signIn();
    return Response.json({ ok: true });
  }
  if (v.action === "cancel" && Number.isInteger(v.id)) { await cancel(Number(v.id)); return Response.json({ ok: true }); }
  return no("Invalid request.", 400);
}
