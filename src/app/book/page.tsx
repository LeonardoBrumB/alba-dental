import { Suspense } from "react";
import type { Metadata } from "next";
import BookingWizard from "@/components/BookingWizard";

export const metadata: Metadata = {
  title: "Book a visit",
  description: "Choose a treatment, a dentist and a time. Booking preview for the Alba Dental concept.",
};

export default function BookPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 pb-24 pt-28 md:px-8 md:pt-36">
      <p className="text-sm font-semibold text-soft">Online booking (preview)</p>
      <h1 className="mt-2 max-w-3xl font-display text-5xl leading-none md:text-7xl">Book a visit in four quick steps.</h1>
      <div className="mt-12">
        <Suspense fallback={<p className="text-soft">Loading...</p>}>
          <BookingWizard />
        </Suspense>
      </div>
    </div>
  );
}
