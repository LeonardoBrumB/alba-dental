import Link from "next/link";
import { clinic } from "@/config/clinic";
import { Logo } from "@/components/Icons";

export default function Footer() {
  return (
    <footer className="on-dark overflow-hidden bg-ink text-paper">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 md:grid-cols-[1.4fr_1fr_1fr_1fr] md:px-8">
        <div>
          <div className="flex items-center gap-2.5">
            <Logo className="size-6" />
            <span className="font-display text-3xl">{clinic.name}</span>
          </div>
          <p className="mt-4 max-w-xs text-paper/70">{clinic.tagline}</p>
          <Link href="/book" className="btn btn-accent mt-8">Book a visit</Link>
        </div>
        <div>
          <h2 className="text-sm font-semibold text-paper/60">Visit</h2>
          <address className="mt-4 not-italic leading-relaxed text-paper/90">
            {clinic.address.map((l) => (<span key={l} className="block">{l}</span>))}
          </address>
        </div>
        <div>
          <h2 className="text-sm font-semibold text-paper/60">Hours</h2>
          <ul className="mt-4 space-y-1.5 text-paper/90">
            {clinic.hours.map((h) => (
              <li key={h.days} className="flex justify-between gap-4"><span>{h.days}</span><span className="text-paper/70">{h.time}</span></li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-semibold text-paper/60">Contact</h2>
          <ul className="mt-4 space-y-1.5">
            <li><a className="inline-block py-1 hover:text-accent" href={`tel:${clinic.phone.replace(/[^\d]/g, "")}`}>{clinic.phone}</a></li>
            <li><a className="inline-block py-1 hover:text-accent" href={`mailto:${clinic.email}`}>{clinic.email}</a></li>
          </ul>
          <p className="mt-5 text-sm text-paper/70">Dental emergency? Call us and we will see you the same day when we can.</p>
        </div>
      </div>
      <div className="border-t border-paper/15">
        <p className="mx-auto max-w-7xl px-5 py-6 text-sm text-paper/60 md:px-8">
          Concept project for portfolio use. {clinic.name} is not a real clinic; address, phone and people are placeholders. Not medical advice.
        </p>
      </div>
    </footer>
  );
}
