"use client";
import { FormEvent, useCallback, useEffect, useState } from "react";

type Row = { id: number; date: string; time: string; personName: string; serviceName: string; how: string; name: string; email: string; phone: string; note: string; status: string };
const send = (body: object) => fetch("/api/owner", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
const day = (d: string, o: Intl.DateTimeFormatOptions) => new Date(`${d}T00:00:00Z`).toLocaleDateString("en-US", { ...o, timeZone: "UTC" });

/** The front desk's day planner: arches and mint, like the rest of the clinic. */
export default function OwnerPanel() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState("");
  const [asking, setAsking] = useState(0);
  const [changing, setChanging] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [who, setWho] = useState("Everyone");

  const load = useCallback(async () => {
    const r = await fetch("/api/owner", { cache: "no-store" });
    setRows(r.ok ? (await r.json()).list : null);
  }, []);
  useEffect(() => { load(); }, [load]);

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

  const active = rows.filter((r) => r.status === "active");
  const shown = rows.filter((r) => who === "Everyone" || r.personName === who);
  const dates = [...new Set(shown.map((r) => r.date))];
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

      {shown.length === 0 && <p className="mt-10 rounded-3xl bg-mist p-10 text-center text-soft">No upcoming bookings.</p>}

      {dates.map((d) => (
        <div key={d} className="mt-10 grid gap-4 sm:grid-cols-[6.5rem_minmax(0,1fr)]">
          <h2 className="flex items-baseline gap-3 sm:block sm:self-start sm:rounded-b-3xl sm:rounded-t-full sm:bg-mist sm:px-2 sm:pb-4 sm:pt-6 sm:text-center">
            <span className="block text-sm font-semibold text-soft">{day(d, { weekday: "short" })}</span>
            <span className="font-display block text-5xl leading-none">{day(d, { day: "numeric" })}</span>
            <span className="block text-sm text-soft">{day(d, { month: "long" })}</span>
          </h2>
          <ul className="grid gap-3">
            {shown.filter((r) => r.date === d).map((b) => {
              const on = b.status === "active";
              return (
                <li key={b.id} className={`rounded-3xl border p-5 [overflow-wrap:anywhere] ${on ? "border-line bg-white" : "border-dashed border-line"}`}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className={`rounded-full px-4 py-1 font-semibold ${on ? "bg-ink text-paper" : "bg-mist text-soft line-through"}`}>{b.time}</span>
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
        </div>
      ))}
    </section>
  );
}
