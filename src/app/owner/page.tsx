import type { Metadata } from "next";
import OwnerPanel from "@/components/OwnerPanel";

export const metadata: Metadata = { title: "Owner panel", robots: { index: false, follow: false } };

export default function Owner() {
  return <OwnerPanel />;
}
