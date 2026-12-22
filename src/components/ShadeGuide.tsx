"use client";

import { useState } from "react";
import Link from "next/link";
import { shades } from "@/config/clinic";
import { RollText } from "@/components/Motion";
import { TOOTH_PATH } from "@/components/Icons";

export default function ShadeGuide() {
  const [i, setI] = useState(2);
  const s = shades[i];

  return (
    <section id="shade" className="on-dark relative scroll-mt-20 overflow-hidden bg-ink py-24 text-paper md:py-32">
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 size-[38rem] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-30 blur-3xl" style={{ background: "radial-gradient(closest-side, var(--accent), transparent)" }} />
      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 md:px-8 lg:grid-cols-2">
        <div>
          <h2 className="font-display text-5xl leading-none md:text-7xl">How white is right for you?</h2>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-paper/75">
            Dentists measure tooth color on a shade guide, from lighter (A1) to deeper (D2). Tap a shade to preview it on the tooth, then book a whitening visit and we will plan your goal together.
          </p>

          <div role="radiogroup" aria-label="Tooth shade" className="mt-8 flex flex-wrap gap-2.5">
            {shades.map((x, idx) => (
              <button
                key={x.id}
                role="radio"
                aria-checked={i === idx}
                onClick={() => setI(idx)}
                className={`flex min-h-11 min-w-14 items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-all active:scale-95 ${
                  i === idx ? "border-accent bg-accent text-accentink" : "border-paper/25 hover:border-paper/70"
                }`}
              >
                <span aria-hidden className="size-3.5 rounded-full border border-black/10" style={{ background: x.color }} />
                {x.id}
              </button>
            ))}
          </div>

          <p className="mt-8 text-sm font-semibold text-paper/60">Your goal shade</p>
          <p className="mt-1 font-display text-5xl" aria-live="polite">
            <span className="sr-only">{s.id} {s.name}</span>
            <RollText text={`${s.id} ${s.name}`} />
          </p>

          <Link href="/book?t=whitening" className="btn btn-accent mt-8">Plan my whitening</Link>
        </div>

        <div className="flex justify-center">
          <svg viewBox="0 0 200 250" className="float w-full max-w-sm drop-shadow-[0_40px_60px_rgba(0,0,0,0.45)]" aria-hidden>
            <defs>
              <linearGradient id="gloss" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#fff" stopOpacity=".65" />
                <stop offset=".45" stopColor="#fff" stopOpacity="0" />
                <stop offset="1" stopColor="#000" stopOpacity=".12" />
              </linearGradient>
            </defs>
            <path className="tooth" d={TOOTH_PATH} fill={s.color} />
            <path d={TOOTH_PATH} fill="url(#gloss)" />
            <path d="M52 44c8-12 22-16 34-12" stroke="#fff" strokeOpacity=".7" strokeWidth="5" strokeLinecap="round" fill="none" />
          </svg>
        </div>
      </div>
      <p className="relative mx-auto mt-12 max-w-7xl px-5 text-sm text-paper/55 md:px-8">Colors on screen are approximate. Your dentist matches shade in person, in natural light.</p>
    </section>
  );
}
