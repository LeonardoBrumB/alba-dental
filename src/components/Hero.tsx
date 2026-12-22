import Link from "next/link";
import { clinic, treatments } from "@/config/clinic";
import { Reveal } from "@/components/Motion";

const quick = ["checkup", "whitening", "aligners", "emergency"];

export default function Hero() {
  return (
    <section className="relative isolate overflow-hidden pb-20 pt-32 md:pb-28 md:pt-40">
      <div aria-hidden className="pointer-events-none absolute -right-40 -top-40 -z-10 size-[44rem] rounded-full opacity-70 blur-3xl" style={{ background: "radial-gradient(closest-side, color-mix(in oklab, var(--accent) 45%, transparent), transparent)" }} />
      <svg aria-hidden viewBox="0 0 1200 300" className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 w-full text-ink opacity-[0.07]" preserveAspectRatio="none">
        <path d="M0 80 C 300 330 900 330 1200 80 L1200 300 L0 300Z" fill="currentColor" />
      </svg>

      <div className="mx-auto grid max-w-7xl items-end gap-14 px-5 md:px-8 lg:grid-cols-[1.35fr_1fr]">
        <div>
          <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-line px-4 py-1.5 text-sm text-soft">
            <span className="size-2 rounded-full bg-accent" /> Now booking this week
          </p>
          <h1 className="font-display text-[3.4rem] leading-[0.98] sm:text-7xl lg:text-[6.4rem]">
            {clinic.tagline}
          </h1>
          <p className="mt-7 max-w-xl text-lg leading-relaxed text-soft">
            Gentle exams, clear plans and no surprises. Book online in under a minute and
            we will take it from there.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link href="/book" className="btn btn-accent">Book a visit</Link>
            <Link href="/#treatments" className="btn btn-line">See treatments</Link>
          </div>
        </div>

        <Reveal delay={200}>
          <div className="rounded-[28px] border border-line bg-paper/80 p-6 shadow-[0_30px_70px_-40px_rgba(14,42,51,.5)] backdrop-blur md:p-7">
            <h2 className="font-display text-3xl">What brings you in?</h2>
            <p className="mt-1 text-sm text-soft">Pick a visit and choose a time on the next screen.</p>
            <ul className="mt-5 grid gap-2.5">
              {quick.map((id) => {
                const t = treatments.find((x) => x.id === id)!;
                return (
                  <li key={id}>
                    <Link href={`/book?t=${id}`} className="group flex min-h-12 items-center justify-between rounded-2xl border border-line px-4 py-3 transition-colors hover:border-ink hover:bg-mist">
                      <span className="font-medium">{t.name}</span>
                      <span className="flex items-center gap-2 text-sm text-soft">
                        {t.minutes} min
                        <svg aria-hidden viewBox="0 0 24 24" className="size-4 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
