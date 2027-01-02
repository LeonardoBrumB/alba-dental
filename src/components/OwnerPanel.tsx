"use client";
import { FormEvent, useCallback, useEffect, useState } from "react";

type Row = { id: number; date: string; time: string; personName: string; serviceName: string; how: string; name: string; email: string; phone: string; note: string; status: string };
const send = (body: object) => fetch("/api/owner", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
const day = (d: string, o: Intl.DateTimeFormatOptions) => new Date(`${d}T00:00:00Z`).toLocaleDateString("en-US", { ...o, timeZone: "UTC" });

/** The front desk's day planner: arches and mint, like the rest of the clinic. */
export default function OwnerPanel() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [today, setToday] = useState("");
  const [error, setError] = useState("");
  const [asking, setAsking] = useState(0);
  const [changing, setChanging] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [who, setWho] = useState("Everyone");

  const load = useCallback(async () => {
    try {
      const r = await fetch("/api/owner", { cache: "no-store" });
      if (r.status === 401) return setRows(null);
      if (!r.ok) return;
      const j = await r.json();
      setToday(j.today);
      setRows(j.list);
    } catch {} // offline for a moment: keep what is on the screen
  }, []);
  useEffect(() => { load(); }, [load]);
  // a panel left open stays current: new bookings, and "today" after midnight
  const signedIn = rows !== null;
  useEffect(() => {
    if (!signedIn) return;
    const refresh = () => { if (!document.hidden) load(); };
    const timer = setInterval(refresh, 60000);
    document.addEventListener("visibilitychange", refresh);
    return () => { clearInterval(timer); document.removeEventListener("visibilitychange", refresh); };
  }, [signedIn, load]);

  async function login(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const r = await send({ action: "login", password: new FormData(e.currentTarget).get("password") });
    if (!r.ok) return setError((await r.json()).error);
    load();
  }

  async function change(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget, f = new FormData(form), others = f.get("others") === "on";
    if (f.get("next") !== f.get("again")) return setMsg({ ok: false, text: "The two new passwords do not match." });
    const r = await send({ action: "password", current: f.get("current"), next: f.get("next"), others });
    if (!r.ok) return setMsg({ ok: false, text: (await r.json()).error });
    setChanging(false);
    setMsg({ ok: true, text: others ? "Password changed. Other devices were signed out." : "Password changed." });
  }

  if (rows === null)
    return (
      <section className="bg-mist px-5 pb-24 pt-32">
        <form onSubmit={login} className="mx-auto grid max-w-sm gap-4 rounded-b-3xl rounded-t-[12rem] bg-paper px-8 pb-9 pt-16 text-center shadow-[0_30px_60px_-30px_rgba(14,42,51,.35)]">
          <span aria-hidden className="mx-auto grid size-16 place-items-center rounded-full bg-accent text-accentink">
            <svg viewBox="0 0 24 24" className="size-8" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M7 3c-2.5 0-4 2-4 4.5 0 2 1 3 1.5 5S5 21 7 21s1.5-6 5-6 3 6 5 6 2-6.5 2.5-8.500S21 9.500 21 7.500C21 5 19.500 3 17 3c-2 0-3 1-5 1S9 3 7 3Z" /></svg>
          </span>
          <h1 className="font-display text-4xl">Front desk</h1>
          <p className="text-soft">Sign in to see who is coming in.</p>
          <label className="grid gap-2 text-left text-sm font-semibold">Password
            <input name="password" type="password" autoComplete="current-password" required className="min-h-12 w-full rounded-full border border-line bg-mist px-5 text-base font-normal" />
          </label>
          <button className="btn btn-ink">Sign in</button>
          {error && <p role="alert" className="font-semibold text-red-800">{error}</p>}
        </form>
      </section>
    );

  const shown = rows.filter((r) => who === "Everyone" || r.personName === who);
  const active = shown.filter((r) => r.status === "active");
  const dates = [...new Set(shown.map((r) => r.date))];
  const week = Array.from({ length: 7 }, (_, i) => {
    const key = new Date(Date.parse(`${today}T00:00:00Z`) + i * 86400000).toISOString().slice(0, 10);
    return { key, n: shown.filter((r) => r.date === key && r.status === "active").length };
  });
  const top = Math.max(1, ...week.map((x) => x.n));
  const people = ["Everyone", ...new Set(rows.map((r) => r.personName))];

  return (
    <section className="mx-auto max-w-4xl px-5 pb-24 pt-28">
      <div className="rounded-b-3xl rounded-t-[3rem] bg-ink px-6 pb-7 pt-10 text-paper sm:rounded-t-[8rem] sm:px-10 sm:text-center">
        <h1 className="font-display text-4xl sm:text-5xl">Front desk</h1>
        <p className="mt-2 opacity-80">{active.length} upcoming {active.length === 1 ? "visit" : "visits"}</p>
        <div className="on-dark mt-6 flex flex-wrap gap-3 sm:justify-center">
          <button className="btn btn-accent min-h-11 px-6" onClick={load}>Refresh</button>
          <button className="btn min-h-11 border border-white/30 px-6" onClick={() => { setChanging(!changing); setMsg(null); }}>Change password</button>
          <button className="btn min-h-11 border border-white/30 px-6" onClick={async () => { await send({ action: "logout" }); setRows(null); setChanging(false); setMsg(null); }}>Sign out</button>
        </div>
      </div>

      {changing && (
        <form onSubmit={change} className="mx-auto mt-6 grid max-w-sm gap-4 rounded-3xl border border-line bg-white p-6">
          <h2 className="font-display text-3xl">Change password</h2>
          <label className="grid gap-2 text-sm font-semibold">Current password<input name="current" type="password" autoComplete="current-password" required className="min-h-12 w-full rounded-full border border-line bg-mist px-5 text-base font-normal" /></label>
          <label className="grid gap-2 text-sm font-semibold">New password (12 characters or more)<input name="next" type="password" autoComplete="new-password" required minLength={12} className="min-h-12 w-full rounded-full border border-line bg-mist px-5 text-base font-normal" /></label>
          <label className="grid gap-2 text-sm font-semibold">Repeat the new password<input name="again" type="password" autoComplete="new-password" required minLength={12} className="min-h-12 w-full rounded-full border border-line bg-mist px-5 text-base font-normal" /></label>
          <label className="flex min-h-11 items-center gap-3"><input type="checkbox" name="others" defaultChecked className="size-5" />Sign out other devices</label>
          <div className="flex flex-wrap gap-3">
            <button className="btn btn-ink min-h-11 px-6">Save password</button>
            <button type="button" className="btn btn-line min-h-11 px-6" onClick={() => { setChanging(false); setMsg(null); }}>Close</button>
          </div>
        </form>
      )}
      {msg && <p role={msg.ok ? "status" : "alert"} className={`mx-auto mt-4 max-w-sm text-center font-semibold ${msg.ok ? "" : "text-red-800"}`}>{msg.text}</p>}

      {people.length > 2 && (
        <div className="mt-6 flex flex-wrap gap-2">
          {people.map((p) => (
            <button key={p} aria-pressed={who === p} onClick={() => setWho(p)} className={`min-h-11 rounded-full border px-5 font-semibold ${who === p ? "border-accent bg-accent text-accentink" : "border-line"}`}>{p}</button>
          ))}
        </div>
      )}

      <div className="mt-8 grid gap-4 sm:grid-cols-[12rem_minmax(0,1fr)]">
        <div className="rounded-b-3xl rounded-t-[6rem] bg-accent px-4 pb-6 pt-8 text-center text-accentink">
          <p className="font-semibold">Today</p>
          <p className="font-display text-8xl leading-none">{week[0].n}</p>
          <p className="text-sm font-semibold">{week[0].n === 1 ? "visit" : "visits"}</p>
        </div>
        <figure className="min-w-0 rounded-3xl border border-line bg-white p-5">
          <figcaption className="font-semibold">Next 7 days</figcaption>
          <ul className="mt-3 grid h-36 grid-cols-7 items-end gap-1.5">
            {week.map((x) => (
              <li key={x.key} aria-label={`${day(x.key, { weekday: "long" })}: ${x.n}`} className="flex h-full flex-col items-center justify-end gap-1">
                <span aria-hidden className="text-sm font-semibold">{x.n}</span>
                <span aria-hidden className={`w-full max-w-9 rounded-t-full ${x.n ? "bg-ink" : "bg-line"}`} style={{ height: x.n ? `${Math.max(14, (x.n / top) * 70)}%` : "4px" }} />
                <span aria-hidden className="text-xs text-soft">{day(x.key, { weekday: "short" })}</span>
              </li>
            ))}
          </ul>
        </figure>
      </div>

      {shown.length === 0 && <p className="mt-10 rounded-3xl bg-mist p-10 text-center text-soft">No upcoming bookings.</p>}

      {dates.map((d, i) => {
        const list = shown.filter((r) => r.date === d);
        const n = list.filter((r) => r.status === "active").length;
        const near = d === today ? "Today" : d === week[1].key ? "Tomorrow" : "";
        return (
          <section key={d} aria-labelledby={`day-${d}`} className={`mt-10 rounded-3xl p-2 sm:p-3 ${i % 2 ? "bg-[color-mix(in_oklab,var(--accent)_22%,var(--paper))]" : "bg-mist"}`}>
            <h2 id={`day-${d}`} className="day-head sticky z-10 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl bg-ink px-5 py-3 text-paper">
              <span className="font-display text-5xl leading-none">{day(d, { day: "numeric" })}</span>
              <span className="grid">
                <span className="text-lg font-semibold">{day(d, { weekday: "long" })}</span>
                <span className="text-sm opacity-80">{day(d, { month: "long" })}{near && `, ${near.toLowerCase()}`}</span>
              </span>
              <span className="ml-auto rounded-full bg-accent px-3 py-1 text-sm font-semibold text-accentink">{n} {n === 1 ? "visit" : "visits"}</span>
            </h2>
            <ul className="mt-2 grid gap-2 sm:mt-3 sm:gap-3">
              {list.map((b) => {
                const on = b.status === "active";
                return (
                  <li key={b.id} className={`rounded-2xl border p-5 [overflow-wrap:anywhere] ${on ? "border-line bg-white" : "border-dashed border-soft bg-paper"}`}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="flex items-center gap-3">
                        <span className={`rounded-full px-4 py-1 font-semibold ${on ? "bg-ink text-paper" : "bg-mist text-soft line-through"}`}>{b.time}</span>
                        <span className="text-sm font-semibold text-soft">{day(d, { weekday: "short", month: "short", day: "numeric" })}</span>
                      </p>
                      <span className={`rounded-full px-3 py-1 text-sm font-semibold ${on ? "bg-accent text-accentink" : "bg-mist text-soft"}`}>{on ? "Confirmed" : "Cancelled"}</span>
                    </div>
                    <p className="font-display mt-3 text-2xl">{b.name}</p>
                    <p className="text-soft">{b.serviceName} with {b.personName}</p>
                    <p className="mt-2 flex flex-wrap gap-x-5 text-sm">
                      <a className="inline-flex min-h-11 items-center underline underline-offset-4" href={`mailto:${b.email}`}>{b.email}</a>
                      {b.phone && <a className="inline-flex min-h-11 items-center underline underline-offset-4" href={`tel:${b.phone}`}>{b.phone}</a>}
                    </p>
                    {b.note && <p className="mt-2 rounded-2xl bg-mist p-3 text-sm">{b.note}</p>}
                    {on && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {asking === b.id ? (
                          <>
                            <button className="btn btn-ink min-h-11 px-5" onClick={async () => { await send({ action: "cancel", id: b.id }); setAsking(0); load(); }}>Yes, cancel it</button>
                            <button className="btn btn-line min-h-11 px-5" onClick={() => setAsking(0)}>Keep</button>
                          </>
                        ) : <button className="btn btn-line min-h-11 px-5" onClick={() => setAsking(b.id)}>Cancel booking</button>}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </section>
  );
}
