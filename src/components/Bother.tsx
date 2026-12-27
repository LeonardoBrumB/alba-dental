"use client";
import Link from "next/link";
import { useState } from "react";
import { treatments } from "@/config/clinic";
import { TreatmentIcon } from "./Icons";

const worries = [
  ["It hurts", "emergency", "#f4b4a4", "Call or book today. We keep room for pain."],
  ["Stains", "whitening", "#f6e3a1", "Often a lighter shade is all it takes."],
  ["Crooked teeth", "aligners", "#bfd8f5", "Clear trays, planned from a scan."],
  ["A gap", "implants", "#cdc6ef", "We talk through what can fill it."],
  ["Shape or size", "veneers", "#f3cadd", "Small changes to shape, planned with you."],
  ["Nothing, just due", "checkup", "#a9e8d9", "The best reason to come in."],
];

export default function Bother() {
  const [pick, setPick] = useState(1);
  const [, id, tint, line] = worries[pick];
  const t = treatments.find((x) => x.id === id)!;
  return (
    <section className="bother" style={{ background: tint }} aria-labelledby="bother-h">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-20 md:grid-cols-[1.2fr_1fr] md:items-center md:px-8">
        <div>
          <h2 id="bother-h" className="font-display text-5xl leading-none md:text-7xl">What bothers you?</h2>
          <div className="mt-8 flex flex-wrap gap-3" role="group" aria-label="Choose what bothers you">
            {worries.map(([w], i) => (
              <button key={w} type="button" className="worry" aria-pressed={pick === i} onClick={() => setPick(i)}>{w}</button>
            ))}
          </div>
        </div>
        <div className="answer" key={id} aria-live="polite">
          <span className="answer-icon"><TreatmentIcon icon={t.icon} /></span>
          <p className="mt-5 text-lg">{line}</p>
          <h3 className="mt-3 font-display text-4xl">{t.name}</h3>
          <p className="mt-2 text-soft">{t.minutes} minute visit</p>
          <Link href={`/book?t=${t.id}`} className="btn btn-ink mt-6">Book this visit</Link>
        </div>
      </div>
    </section>
  );
}
