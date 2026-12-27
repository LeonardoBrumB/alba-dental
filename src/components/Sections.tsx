import Link from "next/link";
import { clinic, faqs, team, treatments } from "@/config/clinic";
import { InView, Reveal } from "@/components/Motion";
import { TreatmentIcon } from "@/components/Icons";

const facts = [
  "Gentle exams",
  "Digital scans, no gooey trays",
  "Sedation options",
  "Evening and Saturday hours",
  "Written plans in plain language",
  "Same-week emergency visits",
];

export function Marquee() {
  const row = [...facts, ...facts];
  return (
    <div aria-hidden className="overflow-hidden border-y border-line bg-mist py-4">
      <div className="marquee gap-10 whitespace-nowrap font-display text-2xl text-ink">
        {row.concat(row).map((f, i) => (
          <span key={i} className="flex items-center gap-10 pr-10">
            {f}
            <span className="size-1.5 rounded-full bg-accent" />
          </span>
        ))}
      </div>
    </div>
  );
}

export function Treatments() {
  return (
    <section id="treatments" className="mx-auto max-w-7xl scroll-mt-20 px-5 py-24 md:px-8 md:py-32">
      <div className="max-w-2xl">
        <h2 className="font-display text-5xl leading-none md:text-7xl">Care for every stage of your smile.</h2>
        <p className="mt-5 text-lg text-soft">Prices are given in writing after your exam, so there is never a surprise at the desk.</p>
      </div>
      <ul className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {treatments.map((t, i) => (
          <li key={t.id}>
            <Reveal delay={(i % 3) * 90} className="h-full">
              <Link href={`/book?t=${t.id}`} className="card-lift flex h-full flex-col rounded-[24px] border border-line bg-paper p-7">
                <span className="flex size-12 items-center justify-center rounded-2xl bg-mist text-ink"><TreatmentIcon icon={t.icon} /></span>
                <h3 className="mt-6 font-display text-3xl">{t.name}</h3>
                <p className="mt-3 flex-1 leading-relaxed text-soft">{t.blurb}</p>
                <span className="mt-6 flex items-center justify-between text-sm font-semibold">
                  <span className="text-soft">{t.minutes} min visit</span>
                  <span className="flex items-center gap-1.5">Book <svg aria-hidden viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg></span>
                </span>
              </Link>
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  );
}

const steps = [
  ["Look", "A relaxed conversation and a digital scan. You see your own teeth on screen and ask anything."],
  ["Plan", "A written plan with options, timing and costs. Nothing starts until you say yes."],
  ["Treat", "Unhurried care, numbing that works and a check-in call the next day."],
];

export function Visit() {
  return (
    <section className="mx-auto max-w-7xl px-5 py-24 md:px-8 md:py-32">
      <h2 className="max-w-3xl font-display text-5xl leading-none md:text-7xl">A visit with no mystery.</h2>
      <InView className="mt-14">
        <div className="h-px w-full bg-line"><div className="line-draw h-px w-full bg-ink" /></div>
        <ol className="grid gap-10 pt-10 md:grid-cols-3">
          {steps.map(([t, d]) => (
            <li key={t}>
              <h3 className="font-display text-4xl">{t}</h3>
              <p className="mt-3 max-w-sm leading-relaxed text-soft">{d}</p>
            </li>
          ))}
        </ol>
      </InView>
    </section>
  );
}

export function Team() {
  return (
    <section id="team" className="scroll-mt-20 bg-mist py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <h2 className="max-w-3xl font-display text-5xl leading-none md:text-7xl">Three dentists, one calm approach.</h2>
        <ul className="mt-14 grid gap-5 md:grid-cols-3">
          {team.map((d, i) => (
            <li key={d.id}>
              <Reveal delay={i * 90} className="h-full">
                <article className="card-lift h-full rounded-[24px] border border-line bg-paper p-7">
                  <div aria-hidden className="flex size-24 items-center justify-center rounded-full bg-ink font-display text-4xl text-paper">{d.initials}</div>
                  <h3 className="mt-6 font-display text-3xl">{d.name}</h3>
                  <p className="mt-1 text-sm font-semibold text-soft">{d.role}</p>
                  <p className="mt-4 leading-relaxed text-soft">{d.focus}</p>
                  <Link href={`/book?d=${d.id}`} className="mt-5 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold underline-offset-4 hover:underline">Book with Dr. {d.name.split(" ").pop()}</Link>
                </article>
              </Reveal>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-sm text-soft">Names and roles are placeholders for this concept project.</p>
      </div>
    </section>
  );
}

export function Faq() {
  return (
    <section id="faq" className="mx-auto grid max-w-7xl scroll-mt-20 gap-12 px-5 py-24 md:grid-cols-[1fr_1.4fr] md:px-8 md:py-32">
      <div className="md:sticky md:top-28 md:self-start"><h2 className="font-display text-5xl leading-none md:text-7xl">Questions, answered.</h2><p className="mt-6 max-w-sm text-lg leading-relaxed text-soft">Cannot find yours? Call us or send a message and a real person answers.</p><a href={`tel:${clinic.phone.replace(/[^\d]/g, "")}`} className="btn btn-line mt-6">Call {clinic.phone}</a></div>
      <div className="divide-y divide-line border-y border-line">
        {faqs.map((f) => (
          <details key={f.q} className="group py-5">
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-6 text-xl font-medium">
              {f.q}
              <span aria-hidden className="relative size-5 shrink-0"><i className="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 bg-ink" /><i className="absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2 bg-ink transition-transform group-open:scale-y-0" /></span>
            </summary>
            <p className="mt-3 max-w-xl leading-relaxed text-soft">{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export function Cta() {
  return (
    <section className="on-dark relative overflow-hidden bg-ink2 text-paper">
      <div aria-hidden className="absolute -left-32 top-0 size-[36rem] rounded-full opacity-40 blur-3xl" style={{ background: "radial-gradient(closest-side, var(--accent), transparent)" }} />
      <div className="relative mx-auto max-w-4xl px-5 py-28 text-center md:px-8">
        <h2 className="font-display text-5xl leading-none md:text-7xl">Your next visit can be easy.</h2>
        <p className="mx-auto mt-6 max-w-xl text-lg text-paper/75">Pick a treatment, choose a time and you are done. We confirm by email and text.</p>
        <Link href="/book" className="btn btn-accent mt-10">Book a visit</Link>
        <p className="mt-5 text-sm text-paper/60">Prefer to talk? Call {clinic.phone}</p>
      </div>
    </section>
  );
}

export function Patients() {
  return (
    <section id="patients" className="mx-auto max-w-7xl scroll-mt-20 px-5 py-24 md:px-8 md:py-32">
      <h2 className="max-w-3xl font-display text-5xl leading-none md:text-7xl">New here? Start with what you need to know.</h2>
      <div className="mt-14 grid gap-5 lg:grid-cols-3">
        <div className="rounded-[24px] border border-line bg-paper p-7">
          <h3 className="font-display text-3xl">Bring to your first visit</h3>
          <ul className="mt-5 space-y-3 text-soft">
            {["Photo ID", "Insurance card, if you have one", "List of medications and allergies", "Recent X-rays, if you have them"].map((x) => (
              <li key={x} className="flex gap-3"><span aria-hidden className="mt-2.5 size-1.5 shrink-0 rounded-full bg-accent" />{x}</li>
            ))}
          </ul>
        </div>
        <div className="rounded-[24px] border border-line bg-paper p-7">
          <h3 className="font-display text-3xl">Insurance and payment</h3>
          <p className="mt-5 leading-relaxed text-soft">We check your benefits before you arrive and give you a written estimate before any treatment. Cards, HSA and FSA are welcome, and payment plans are available.</p>
          <p className="mt-4 text-sm text-soft">Accepted plans and financing partners are placeholders in this concept.</p>
        </div>
        <div className="on-dark rounded-[24px] bg-ink p-7 text-paper">
          <h3 className="font-display text-3xl">Dental emergency?</h3>
          <p className="mt-5 leading-relaxed text-paper/75">Pain, swelling, a broken or knocked-out tooth. Call now and we will see you the same day when we can.</p>
          <a href={`tel:${clinic.phone.replace(/[^\d]/g, "")}`} className="btn btn-accent mt-6">Call {clinic.phone}</a>
        </div>
      </div>
    </section>
  );
}
