"use client";
import { FormEvent, useCallback, useEffect, useState } from "react";

type Row = { id: number; date: string; time: string; personName: string; serviceName: string; how: string; name: string; email: string; phone: string; note: string; status: string };
const send = (body: object) => fetch("/api/owner", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
const field: React.CSSProperties = { display: "block", width: "100%", minHeight: 48, padding: "0 14px", border: "1px solid currentColor", borderRadius: 10, background: "transparent", color: "inherit", fontSize: 16 };
const button: React.CSSProperties = { minHeight: 44, padding: "0 18px", border: "1px solid currentColor", borderRadius: 999, background: "transparent", color: "inherit", cursor: "pointer", fontWeight: 600 };

export default function OwnerPanel() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState("");
  const [asking, setAsking] = useState(0);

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

  return (
    <div style={{ maxWidth: 760, margin: "0 auto", padding: "112px 20px 80px" }}>
      <h1 style={{ fontSize: 36, margin: 0 }}>Owner panel</h1>
      {rows === null ? (
        <form onSubmit={login} style={{ marginTop: 24, display: "grid", gap: 12, maxWidth: 360 }}>
          <label>Password<input name="password" type="password" autoComplete="current-password" required style={{ ...field, marginTop: 6 }} /></label>
          <button style={button}>Sign in</button>
          {error && <p role="alert">{error}</p>}
        </form>
      ) : (
        <>
          <p style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button style={button} onClick={load}>Refresh</button>
            <button style={button} onClick={async () => { await send({ action: "logout" }); setRows(null); }}>Sign out</button>
          </p>
          {rows.length === 0 && <p>No upcoming bookings.</p>}
          <ul style={{ listStyle: "none", padding: 0, display: "grid", gap: 14 }}>
            {rows.map((b) => (
              <li key={b.id} style={{ border: "1px solid currentColor", borderRadius: 16, padding: 16, opacity: b.status === "active" ? 1 : 0.55, overflowWrap: "anywhere" }}>
                <strong>{b.date}, {b.time}</strong> · {b.status === "active" ? "confirmed" : "cancelled"}
                <br />{b.serviceName} with {b.personName} ({b.how.toLowerCase()})
                <br />{b.name} · {b.email}{b.phone ? ` · ${b.phone}` : ""}
                {b.note && <><br />{b.note}</>}
                {b.status === "active" && (
                  <p style={{ margin: "10px 0 0", display: "flex", gap: 10, flexWrap: "wrap" }}>
                    {asking === b.id ? (
                      <>
                        <button style={button} onClick={async () => { await send({ action: "cancel", id: b.id }); setAsking(0); load(); }}>Yes, cancel it</button>
                        <button style={button} onClick={() => setAsking(0)}>Keep</button>
                      </>
                    ) : <button style={button} onClick={() => setAsking(b.id)}>Cancel booking</button>}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
