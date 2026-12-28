"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { clinic, isHoliday, team, treatments } from "@/config/clinic";
import { TreatmentIcon } from "@/components/Icons";

const STEPS = ["Treatment", "Dentist", "Date and time", "Your details"] as const;
const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const pad = (n: number) => String(n).padStart(2, "0");
const keyOf = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const fmtTime = (h: number, m: number) => `${((h + 11) % 12) + 1}:${pad(m)} ${h < 12 ? "am" : "pm"}`;

type Busy = { person: string; date: string; start: number; minutes: number };
type Saved = { ref: string; text: string };
const STORE = "alba-booking";
const api = (path: string, body: object) => fetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

function slotsFor(date: Date, minutes: number) {
  const hrs = clinic.schedule[date.getDay()];
  if (!hrs) return [];
  const out: { s: string; start: number }[] = [];
  for (let t = hrs[0] * 60; t + minutes <= hrs[1] * 60; t += 30) out.push({ s: fmtTime(Math.floor(t / 60), t % 60), start: t });
  return out;
}

function Wizard() {
  const params = useSearchParams();
  const initialT = treatments.find((t) => t.id === params.get("t"))?.id ?? "";
  const initialD = team.find((d) => d.id === params.get("d"))?.id ?? "";

  const [step, setStep] = useState(initialT ? 1 : 0);
  const [treatment, setTreatment] = useState(initialT);
  const [dentist, setDentist] = useState(initialD || "any");
  const [dateKey, setDateKey] = useState("");
  const [time, setTime] = useState("");
  const [form, setForm] = useState({ name: "", email: "", phone: "", notes: "", consent: false });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState<{ who: string } | null>(null);
  const [busy, setBusy] = useState<Busy[] | null>(null);
  const [saved, setSaved] = useState<Saved | null>(null);
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState("");
  const [notice, setNotice] = useState("");
  const [website, setWebsite] = useState("");

  const loadBusy = useCallback(async () => {
    try {
      const r = await fetch("/api/booking", { cache: "no-store" });
      if (!r.ok) throw new Error();
      setBusy((await r.json()).busy);
    } catch { setFailed("Online booking is unavailable right now. Please call us."); }
  }, []);
  useEffect(() => {
    loadBusy();
    try {
      const v: Saved | null = JSON.parse(localStorage.getItem(STORE) ?? "null");
      if (v) api("/api/booking/manage", { ref: v.ref }).then((r) => r.json()).then((j) => { if (j.status === "active") setSaved(v); });
    } catch {}
  }, [loadBusy]);

  async function cancelSaved() {
    if (!saved) return;
    try {
      const r = await api("/api/booking/manage", { ref: saved.ref, action: "cancel" });
      if (!r.ok) return setNotice((await r.json()).error);
    } catch { return setNotice("We could not reach the server. Check your connection and try again."); }
    try { localStorage.removeItem(STORE); } catch {}
    setSaved(null); setDone(null); setStep(0); setTime(""); setDateKey("");
    setNotice("Your appointment was cancelled and the time is free again.");
    loadBusy();
  }
  const top = useRef<HTMLDivElement>(null);

  const t = treatments.find((x) => x.id === treatment);
  const available = useMemo(() => team.filter((d) => !t || d.treats.includes(t.id)), [t]);

  const days = useMemo(() => {
    const base = new Date();
    base.setHours(0, 0, 0, 0);
    return Array.from({ length: 21 }, (_, i) => {
      const d = new Date(base);
      d.setDate(base.getDate() + i + 1);
      return d;
    });
  }, []);

  const selectedDentists = dentist === "any" ? available : available.filter((d) => d.id === dentist);
  const dayOpen = (d: Date) => !isHoliday(keyOf(d)) && !!clinic.schedule[d.getDay()] && selectedDentists.some((x) => x.days.includes(d.getDay()));

  const selectedDate = days.find((d) => keyOf(d) === dateKey);
  const slots = selectedDate && t
    ? slotsFor(selectedDate, t.minutes).map(({ s, start }) => ({
        s,
        start,
        taken: !busy || selectedDentists.filter((x) => x.days.includes(selectedDate.getDay()))
          .every((x) => busy.some((b) => b.person === x.id && b.date === dateKey && b.start < start + t.minutes && b.start + b.minutes > start)),
      }))
    : [];

  function go(n: number) {
    setStep(n);
    requestAnimationFrame(() => {
      top.current?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
      // the button just pressed is gone, so focus moves to the new question
      const q = top.current?.querySelector<HTMLElement>("legend, h2");
      if (q) { q.tabIndex = -1; q.focus({ preventScroll: true }); }
    });
  }

  function validate() {
    const e: Record<string, string> = {};
    if (form.name.trim().length < 2) e.name = "Enter your full name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = "Enter a valid email address.";
    if (form.phone.replace(/\D/g, "").length < 7) e.phone = "Enter a phone number we can text.";
    if (!form.consent) e.consent = "Please confirm to continue.";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  const who = dentist === "any" ? "First available dentist" : team.find((d) => d.id === dentist)?.name;
  const prettyDate = selectedDate?.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });

  async function submit() {
    if (sending || !validate() || !t) return;
    const start = slots.find((x) => x.s === time)?.start;
    setSending(true); setFailed("");
    try {
      const r = await api("/api/booking", { service: t.id, person: dentist, date: dateKey, start, ...form, note: form.notes, website });
      const j = await r.json();
      if (!r.ok) {
        setFailed(j.error);
        if (j.taken) { setTime(""); setStep(2); await loadBusy(); }
        return;
      }
      const v = { ref: j.ref, text: `${t.name} with ${j.personName} on ${prettyDate} at ${time}` };
      try { localStorage.setItem(STORE, JSON.stringify(v)); } catch {}
      setSaved(v); setNotice(""); setDone({ who: j.personName }); window.scrollTo(0, 0);
      loadBusy();
    } catch { setFailed("We could not reach the server. Check your connection and try again."); }
    finally { setSending(false); }
  }

  if (done) {
    return (
      <div role="status" className="rounded-[28px] border border-line bg-paper p-8 md:p-12">
        <span className="flex size-14 items-center justify-center rounded-full bg-accent text-accentink">
          <svg aria-hidden viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7" /></svg>
        </span>
        <h2 className="mt-6 font-display text-5xl">You are all set, {form.name.split(" ")[0]}.</h2>
        <p className="mt-4 text-lg text-soft">{t?.name} with {done.who} on {prettyDate} at {time}.</p>
        <p className="mt-6 rounded-2xl bg-mist p-4 text-sm text-soft">This time is now reserved in our calendar. You can cancel it from this device up to 24 hours before. Alba Dental is a concept clinic, so no real visit takes place.</p>
        {notice && <p role="alert" className="mt-4 text-sm font-semibold">{notice}</p>}
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/" className="btn btn-ink">Back to home</Link>
          <button onClick={cancelSaved} className="btn btn-line">Cancel this appointment</button>
        </div>
      </div>
    );
  }

  return (
    <div ref={top} className="scroll-mt-28">
      {saved && (
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-mist p-5">
          <p><span className="block font-semibold">Your upcoming appointment</span><span className="text-sm text-soft">{saved.text}</span></p>
          <button onClick={cancelSaved} className="btn btn-line min-h-11 px-5">Cancel it</button>
        </div>
      )}
      {notice && <p role="status" className="mb-6 font-semibold">{notice}</p>}
      {failed && <p role="alert" className="mb-6 rounded-2xl border border-red-700 p-4 text-sm font-semibold text-red-800">{failed}</p>}
      <ol aria-label="Progress" className="mb-8 grid grid-cols-4 gap-2">
        {STEPS.map((s, i) => (
          <li key={s} aria-current={i === step ? "step" : undefined}>
            <div className={`h-1 rounded-full transition-colors duration-500 ${i <= step ? "bg-ink" : "bg-line"}`} />
            <span className={`mt-2 hidden text-sm sm:block ${i === step ? "font-semibold" : "text-soft"}`}>{s}</span>
          </li>
        ))}
      </ol>
      <p className="mb-6 text-sm font-semibold text-soft sm:hidden">Step {step + 1} of 4: {STEPS[step]}</p>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="min-h-[26rem] min-w-0">
          {step === 0 && (
            <fieldset>
              <legend className="font-display text-4xl md:text-5xl">What brings you in?</legend>
              <div role="radiogroup" className="mt-8 grid gap-3 sm:grid-cols-2">
                {treatments.map((x) => (
                  <button key={x.id} role="radio" aria-checked={treatment === x.id}
                    onClick={() => { setTreatment(x.id); setDentist((d) => (d !== "any" && !team.find((m) => m.id === d)?.treats.includes(x.id) ? "any" : d)); setDateKey(""); setTime(""); }}
                    className={`flex min-h-24 items-start gap-4 rounded-2xl border p-4 text-left transition-all active:scale-[.98] ${treatment === x.id ? "border-ink bg-mist" : "border-line hover:border-ink"}`}>
                    <span className="mt-0.5 text-ink"><TreatmentIcon icon={x.icon} /></span>
                    <span><span className="block font-semibold">{x.name}</span><span className="text-sm text-soft">{x.minutes} min</span></span>
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          {step === 1 && (
            <fieldset>
              <legend className="font-display text-4xl md:text-5xl">Who would you like to see?</legend>
              <div role="radiogroup" className="mt-8 grid gap-3">
                <button role="radio" aria-checked={dentist === "any"} onClick={() => { setDentist("any"); setDateKey(""); setTime(""); }}
                  className={`min-h-16 rounded-2xl border p-4 text-left transition-all active:scale-[.99] ${dentist === "any" ? "border-ink bg-mist" : "border-line hover:border-ink"}`}>
                  <span className="block font-semibold">First available</span><span className="text-sm text-soft">Fastest way to get a time that works.</span>
                </button>
                {available.map((d) => (
                  <button key={d.id} role="radio" aria-checked={dentist === d.id} onClick={() => { setDentist(d.id); setDateKey(""); setTime(""); }}
                    className={`flex min-h-16 items-center gap-4 rounded-2xl border p-4 text-left transition-all active:scale-[.99] ${dentist === d.id ? "border-ink bg-mist" : "border-line hover:border-ink"}`}>
                    <span aria-hidden className="flex size-12 shrink-0 items-center justify-center rounded-full bg-ink font-display text-xl text-paper">{d.initials}</span>
                    <span><span className="block font-semibold">{d.name}</span><span className="text-sm text-soft">{d.role}</span></span>
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          {step === 2 && (
            <div>
              <h2 className="font-display text-4xl md:text-5xl">Pick a day and time.</h2>
              <div role="radiogroup" aria-label="Day" className="mt-8 grid grid-cols-[repeat(auto-fill,minmax(3.5rem,1fr))] gap-2">
                {days.map((d) => {
                  const open = dayOpen(d);
                  const k = keyOf(d);
                  return (
                    <button key={k} role="radio" aria-checked={dateKey === k} disabled={!open}
                      onClick={() => { setDateKey(k); setTime(""); }}
                      className={`flex min-h-[4.5rem] flex-col items-center justify-center rounded-2xl border text-center transition-all active:scale-95 disabled:cursor-not-allowed disabled:opacity-35 ${dateKey === k ? "border-ink bg-ink text-paper" : "border-line enabled:hover:border-ink"}`}>
                      <span className="text-xs font-semibold">{DAY_NAMES[d.getDay()]}</span>
                      <span className="font-display text-2xl leading-none">{d.getDate()}</span>
                      <span className="text-[11px]">{d.toLocaleDateString("en-US", { month: "short" })}</span>
                    </button>
                  );
                })}
              </div>
              <div className="mt-6" aria-live="polite">
                {!dateKey && <p className="text-soft">Choose a day to see open times.</p>}
                {dateKey && (
                  <div role="radiogroup" aria-label="Time" className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                    {slots.map(({ s, taken }) => (
                      <button key={s} role="radio" aria-checked={time === s} disabled={taken} onClick={() => setTime(s)}
                        className={`min-h-12 rounded-xl border text-sm font-semibold transition-all active:scale-95 disabled:cursor-not-allowed disabled:line-through disabled:opacity-35 ${time === s ? "border-accent bg-accent text-accentink" : "border-line enabled:hover:border-ink"}`}>
                        {s}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {step === 3 && (
            <form noValidate onSubmit={(e) => { e.preventDefault(); submit(); }}>
              <h2 className="font-display text-4xl md:text-5xl">Almost done.</h2>
              <div className="mt-8 grid gap-5">
                <input tabIndex={-1} autoComplete="off" aria-hidden name="website" value={website} onChange={(e) => setWebsite(e.target.value)} className="absolute -left-[9999px] size-px" />
                {([["name", "Full name", "text", "name"], ["email", "Email", "email", "email"], ["phone", "Mobile phone", "tel", "tel"]] as const).map(([k, label, type, ac]) => (
                  <div key={k}>
                    <label htmlFor={k} className="block text-sm font-semibold">{label}</label>
                    <input id={k} type={type} autoComplete={ac} value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })}
                      aria-invalid={!!errors[k]} aria-describedby={errors[k] ? `${k}-e` : undefined}
                      className="mt-1.5 min-h-12 w-full rounded-xl border border-line bg-paper px-4 text-base outline-none transition-colors focus:border-ink aria-[invalid=true]:border-red-700" />
                    {errors[k] && <p id={`${k}-e`} className="mt-1.5 text-sm text-red-800">{errors[k]}</p>}
                  </div>
                ))}
                <div>
                  <label htmlFor="notes" className="block text-sm font-semibold">Anything we should know? <span className="font-normal text-soft">(optional)</span></label>
                  <textarea id="notes" rows={3} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    className="mt-1.5 w-full rounded-xl border border-line bg-paper px-4 py-3 text-base outline-none focus:border-ink" />
                </div>
                <div>
                  <label className="flex items-start gap-3 text-sm">
                    <input type="checkbox" aria-invalid={!!errors.consent} aria-describedby={errors.consent ? "consent-error" : undefined} checked={form.consent} onChange={(e) => setForm({ ...form, consent: e.target.checked })} className="mt-1 size-5 accent-[var(--ink)]" />
                    <span>I agree that my name, email and phone are stored to manage this booking and deleted 30 days after the date. This is a concept clinic: no real visit takes place.</span>
                  </label>
                  {errors.consent && <p id="consent-error" className="mt-1.5 text-sm text-red-800">{errors.consent}</p>}
                </div>
                <button type="submit" disabled={sending} className="btn btn-accent w-full disabled:opacity-60 sm:w-auto">{sending ? "Booking..." : "Confirm appointment"}</button>
              </div>
            </form>
          )}

          <div className="mt-10 flex items-center justify-between">
            <button onClick={() => go(step - 1)} disabled={step === 0} className="btn btn-line min-h-11 px-5 disabled:invisible">Back</button>
            {step < 3 && (
              <button onClick={() => go(step + 1)}
                disabled={(step === 0 && !treatment) || (step === 2 && (!dateKey || !time))}
                className="btn btn-ink px-7 disabled:opacity-40">Continue</button>
            )}
          </div>
        </div>

        <aside aria-label="Your visit" className="h-fit rounded-[24px] border border-line bg-mist p-6 lg:sticky lg:top-28">
          <h2 className="font-display text-3xl">Your visit</h2>
          <dl className="mt-5 space-y-4 text-sm">
            {[
              ["Treatment", t ? `${t.name} (${t.minutes} min)` : "Not chosen yet"],
              ["Dentist", treatment || dentist !== "any" ? who : "Not chosen yet"],
              ["When", dateKey && time ? `${prettyDate}, ${time}` : "Not chosen yet"],
              ["Where", clinic.address.join(", ")],
            ].map(([a, b]) => (
              <div key={a}><dt className="font-semibold text-soft">{a}</dt><dd className="mt-0.5 text-base">{b}</dd></div>
            ))}
          </dl>
        </aside>
      </div>
    </div>
  );
}

// Remount when the link changes (?t= / ?d=) so a new choice always replaces the old state.
export default function BookingWizard() {
  const params = useSearchParams();
  return <Wizard key={params.toString()} />;
}
