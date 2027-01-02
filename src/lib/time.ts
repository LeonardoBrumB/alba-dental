// "Now" in the business time zone, as plain wall-clock values.
export function wallNow(timeZone: string) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date()).map((x) => [x.type, x.value]));
  const today = `${p.year}-${p.month}-${p.day}`;
  return { today, ms: Date.parse(`${today}T${p.hour}:${p.minute}:00Z`) };
}
export const hoursUntil = (date: string, start: number, timeZone: string) => (Date.parse(`${date}T00:00:00Z`) + start * 60000 - wallNow(timeZone).ms) / 3600000;
export const isDate = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v)) && new Date(v).toISOString().startsWith(v);
export const clean = (v: unknown, max: number) => String(v ?? "").replace(/[\u0000-\u001F\u007F\u200B-\u200F\u202A-\u202E<>]/g, " ").trim().slice(0, max);
// used by the form and by the server, so both always agree
export const isEmail = (v: string) => /^[^@\s"<>]+@[^@\s"'<>]+\.[^@\s"'<>]+$/.test(v);
/** A full US number, or an international one that starts with "+". */
export function isPhone(v: string) {
  const d = v.replace(/\D/g, "");
  return v.trim().startsWith("+") ? d.length >= 8 && d.length <= 15 : /^1?[2-9]\d{9}$/.test(d);
}
export const prettyTime = (min: number) => `${((Math.floor(min / 60) + 11) % 12) + 1}:${String(min % 60).padStart(2, "0")} ${min < 720 ? "am" : "pm"}`;
