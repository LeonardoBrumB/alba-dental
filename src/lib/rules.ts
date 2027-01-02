import { clinic, isHoliday, team, treatments } from "@/config/clinic";
import { clean, hoursUntil, isDate, isEmail, isPhone } from "./time";
import type { NewBooking } from "./store";

export const BUSINESS = clinic.name;
export const TIME_ZONE = "America/Chicago";
export const CANCEL_HOURS = 24;
export const personName = (id: string) => team.find((d) => d.id === id)?.name ?? id;
export const serviceName = (id: string) => treatments.find((t) => t.id === id)?.name ?? id;

/** Everything is checked again on the server: the browser is never trusted. */
export function validate(v: Record<string, unknown>): NewBooking | string {
  const t = treatments.find((x) => x.id === v.service);
  if (!t) return "Choose a treatment.";
  const date = String(v.date ?? ""), start = Number(v.start);
  if (!isDate(date)) return "Choose a day.";
  const weekday = new Date(date).getUTCDay(), hours = clinic.schedule[weekday];
  if (isHoliday(date)) return "The clinic is closed on that holiday.";
  if (!hours || !Number.isInteger(start) || start % 30 || start < hours[0] * 60 || start + t.minutes > hours[1] * 60) return "That time is outside opening hours.";
  const ahead = hoursUntil(date, start, TIME_ZONE);
  if (ahead < 1 || ahead > 24 * 31) return "Choose a time in the next few weeks.";
  const candidates = team.filter((d) => d.treats.includes(t.id) && d.days.includes(weekday) && (v.person === "any" || v.person === d.id)).map((d) => d.id);
  if (!candidates.length) return "That dentist is not available on this day.";
  const name = clean(v.name, 80), email = clean(v.email, 120).toLowerCase(), phone = clean(v.phone, 40);
  if (name.length < 2) return "Enter your full name.";
  if (!isEmail(email)) return "Enter a valid email address.";
  if (!isPhone(phone)) return "Enter a 10-digit phone number, or start with + for other countries.";
  if (v.consent !== true) return "Please confirm to continue.";
  return { candidates, service: t.id, date, start, minutes: t.minutes, how: "In the office", name, email, phone, note: clean(v.note, 400) };
}
