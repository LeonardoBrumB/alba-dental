"use client";

import { useEffect, useRef, type ReactNode } from "react";

export function useInView<T extends HTMLElement>(threshold = 0.15) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) {
      el.dataset.in = "1";
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.dataset.in = "1";
          io.disconnect();
        }
      },
      { threshold, rootMargin: "0px 0px -6% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return ref;
}

/** Block that fades up once when it enters the screen. */
export function Reveal({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useInView<HTMLDivElement>();
  return (
    <div ref={ref} className={`rv ${className}`} style={{ ["--d" as string]: `${delay}ms` }}>
      {children}
    </div>
  );
}

/** Text whose letters roll up when `text` changes (use a key on the parent or rely on key here). */
export function RollText({ text }: { text: string }) {
  return (
    <span key={text} className="rl" aria-hidden>
      {Array.from(text).map((ch, i) => (
        <span key={i} className="rc" style={{ ["--i" as string]: i }}>
          {ch === " " ? "\u00a0" : ch}
        </span>
      ))}
    </span>
  );
}

/** Wrapper that adds data-in for CSS-driven children (like a drawing line). */
export function InView({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useInView<HTMLDivElement>(0.3);
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
