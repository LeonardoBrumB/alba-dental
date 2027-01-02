// Small helpers for the booking screens. Browser only.

/** US style while typing: (312) 555-0142. Anything that is not a US number keeps its plain digits. */
export function formatPhone(value: string) {
  if (value.trim().startsWith("+")) return value;
  const all = value.replace(/\D/g, "");
  const code = all.startsWith("1"), d = code ? all.slice(1) : all;
  if (d.length > 10) return all;
  const local = d.length <= 3 ? d : d.length <= 6 ? `(${d.slice(0, 3)}) ${d.slice(3)}` : `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
  return code ? `1 ${local}`.trim() : local;
}

/** The instant when a clock in `timeZone` shows that date and time. */
function toUtc(date: string, start: number, timeZone: string) {
  const wall = Date.parse(`${date}T00:00:00Z`) + start * 60000;
  const shown = (ms: number) => {
    const p = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date(ms)).map((x) => [x.type, x.value]));
    return Date.parse(`${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:00Z`);
  };
  const guess = wall - (shown(wall) - wall);
  return new Date(guess - (shown(guess) - wall));
}

type Visit = { title: string; date: string; start: number; minutes: number; timeZone: string; place?: string; details: string };

export function calendarFile(v: Visit) {
  const stamp = (d: Date) => d.toISOString().replace(/[-:]|\.\d{3}/g, "");
  const text = (s: string) => s.replace(/([\\;,])/g, "\\$1").replace(/\n/g, "\\n");
  // the same visit always gets the same id, so adding it twice updates it instead of duplicating it
  const id = `${v.date}-${v.start}-${v.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  const from = toUtc(v.date, v.start, v.timeZone);
  return [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//concept site//booking//EN", "BEGIN:VEVENT",
    `UID:${id}@concept`, `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(from)}`, `DTEND:${stamp(new Date(from.getTime() + v.minutes * 60000))}`,
    `SUMMARY:${text(v.title)}`, ...(v.place ? [`LOCATION:${text(v.place)}`] : []), `DESCRIPTION:${text(v.details)}`,
    "END:VEVENT", "END:VCALENDAR", "",
  ].map((line) => line.replace(/(.{74})(?=.)/g, "$1\r\n ")).join("\r\n");
}

export function downloadCalendar(v: Visit) {
  const url = URL.createObjectURL(new Blob([calendarFile(v)], { type: "text/calendar;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = "appointment.ics";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
