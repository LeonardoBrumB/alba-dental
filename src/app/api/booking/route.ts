import { connection } from "next/server";
import { allow, busy, clientIp, create, notifyOwner, readJson } from "@/lib/store";
import { BUSINESS, TIME_ZONE, personName, serviceName, validate } from "@/lib/rules";
import { prettyTime, wallNow } from "@/lib/time";

const down = () => Response.json({ error: "Online booking is unavailable right now. Please call us." }, { status: 503 });

// only times that are taken: no names or contacts ever leave through here
export async function GET() {
  await connection();
  try { return Response.json({ busy: await busy(wallNow(TIME_ZONE).today) }, { headers: { "Cache-Control": "no-store" } }); }
  catch (e) { console.error(e); return down(); }
}

export async function POST(req: Request) {
  const v = await readJson(req);
  if (!v || v.website) return Response.json({ error: "Invalid request." }, { status: 400 }); // website = honeypot
  const b = validate(v);
  if (typeof b === "string") return Response.json({ error: b }, { status: 400 });
  try {
    if (!(await allow(`new:${clientIp(req)}`, 8, 3600))) return Response.json({ error: "Too many requests. Try again in an hour." }, { status: 429 });
    const r = await create(b, wallNow(TIME_ZONE).today);
    if (r === "taken") return Response.json({ error: "That time was just taken. Please pick another one.", taken: true }, { status: 409 });
    if (r === "full") return Response.json({ error: "You already have the maximum number of upcoming bookings." }, { status: 409 });
    await notifyOwner(`${BUSINESS}: new booking`, `${serviceName(b.service)} with ${personName(r.person)}\n${b.date} at ${prettyTime(b.start)}\n${b.name}, ${b.email} ${b.phone}\n${b.note}`);
    return Response.json({ ref: r.ref, person: r.person, personName: personName(r.person) }, { status: 201 });
  } catch (e) { console.error(e); return down(); }
}
