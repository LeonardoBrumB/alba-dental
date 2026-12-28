"use client";

import Link from "next/link";
import { useState } from "react";
import { useLenis } from "lenis/react";
import { clinic } from "@/config/clinic";
import { Logo } from "@/components/Icons";

const links = [
  ["/#treatments", "Treatments"],
  ["/#shade", "Shade guide"],
  ["/#team", "Team"],
  ["/#faq", "FAQ"],
] as const;

export default function Header() {
  const [hidden, setHidden] = useState(false);
  const [solid, setSolid] = useState(false);

  useLenis(({ scroll, direction }) => {
    setSolid(scroll > 30);
    if (scroll < 120) setHidden(false);
    else if (direction === 1) setHidden(true);
    else if (direction === -1) setHidden(false);
  });

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[transform,background-color,backdrop-filter,border-color] duration-500 ${
        hidden ? "-translate-y-full" : "translate-y-0"
      } ${solid ? "border-b border-line bg-paper/80 backdrop-blur-md" : "border-b border-transparent bg-transparent"}`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3.5 md:px-8">
        <Link href="/" className="flex items-center gap-2.5" aria-label={`${clinic.name} home`}>
          <Logo className="size-6 text-ink" />
          <span className="font-display text-2xl leading-none">{clinic.name}</span>
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-8 text-[0.95rem] md:flex">
          {links.map(([href, label]) => (
            <Link key={href} href={href} className="py-2 text-soft transition-colors hover:text-ink">
              {label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <a href={`tel:${clinic.phone.replace(/[^\d]/g, "")}`} className="hidden px-3 py-2 text-[0.95rem] text-soft transition-colors hover:text-ink lg:block">
            {clinic.phone}
          </a>
          <Link href="/book" className="btn btn-ink min-h-11 px-5 py-2.5 text-[0.95rem]">
            Book a visit
          </Link>
          <details className="relative md:hidden">
            <summary aria-label="Menu" className="flex size-11 cursor-pointer list-none items-center justify-center rounded-full border border-line">
              <svg aria-hidden viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M4 8h16M4 16h16" /></svg>
            </summary>
            <div className="absolute right-0 mt-3 w-56 rounded-2xl border border-line bg-paper p-2 shadow-xl">
              {links.map(([href, label]) => (
                <Link key={href} href={href} className="block rounded-xl px-4 py-3 hover:bg-mist">
                  {label}
                </Link>
              ))}
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}
