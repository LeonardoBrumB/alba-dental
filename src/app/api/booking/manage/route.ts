import { allow, byRef, cancel, clientIp, notifyOwner, readJson } from "@/lib/store";
import { BUSINESS, CANCEL_HOURS, TIME_ZONE, serviceName } from "@/lib/rules";
import { hoursUntil, prettyTime } from "@/lib/time";

// The secret code given at booking time is the only way to see or cancel it.
export async function POST(req: Request) {
  const v = await readJson(req);
  if (!v || typeof v.ref !== "string" || v.ref.length !== 24) return Response.json({ error: "Invalid request." }, { status: 400 });
  try {
    if (!(await allow(`manage:${clientIp(req)}`, 120, 3600))) return Response.json({ error: "Too many requests." }, { status: 429 });
    const b = await byRef(v.ref);
    if (!b) return Response.json({ error: "Booking not found." }, { status: 404 });
    if (v.action !== "cancel") return Response.json({ status: b.status });
    if (b.status === "active") {
      if (hoursUntil(b.date, b.start, TIME_ZONE) < CANCEL_HOURS) return Response.json({ error: `It is less than ${CANCEL_HOURS} hours away. Please call to change it.` }, { status: 409 });
      await cancel(b.id);
      await notifyOwner(`${BUSINESS}: booking cancelled`, `${serviceName(b.service)}, ${b.date} at ${prettyTime(b.start)}, ${b.name}`);
    }
    return Response.json({ status: "cancelled" });
  } catch (e) { console.error(e); return Response.json({ error: "Unavailable right now." }, { status: 503 }); }
}
