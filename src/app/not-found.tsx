import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-40 text-center">
      <p className="text-sm font-semibold text-soft">404</p>
      <h1 className="mt-2 font-display text-6xl leading-none md:text-8xl">This page has a cavity.</h1>
      <p className="mx-auto mt-6 max-w-md text-lg text-soft">The page you wanted is not here. Head home or book a visit instead.</p>
      <div className="mt-8 flex justify-center gap-3">
        <Link href="/" className="btn btn-ink">Go home</Link>
        <Link href="/book" className="btn btn-accent">Book a visit</Link>
      </div>
    </div>
  );
}
