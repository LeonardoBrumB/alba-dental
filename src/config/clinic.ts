// Single source of content. Swap this file (and the theme) to reuse the site
// for an aesthetic clinic or a law firm.

export const clinic = {
  theme: "dental" as "dental" | "aesthetic" | "law",
  name: "Alba Dental",
  tagline: "Dentistry that feels like a deep breath.",
  description:
    "Alba Dental is a concept dental practice: gentle exams, clear treatment plans and online booking. Portfolio project, not a real clinic.",
  phone: "(555) 010-0148",
  email: "hello@alba-dental.example",
  address: ["214 Example Street", "Austin, TX 78701"],
  hours: [
    { days: "Mon to Fri", time: "8:00 am to 6:00 pm" },
    { days: "Saturday", time: "9:00 am to 1:00 pm" },
    { days: "Sunday", time: "Closed" },
  ],
  // open hours per weekday (0 = Sunday): [openHour, closeHour] in 24h, null = closed
  schedule: [null, [8, 18], [8, 18], [8, 18], [8, 18], [8, 18], [9, 13]] as ([number, number] | null)[],
};

export type Treatment = {
  id: string;
  name: string;
  blurb: string;
  minutes: number;
  icon: "check" | "spark" | "align" | "implant" | "veneer" | "alert";
};

export const treatments: Treatment[] = [
  { id: "checkup", name: "Check-up and cleaning", blurb: "A calm exam, a gentle polish and a plain-language plan. Digital scans, no gooey trays.", minutes: 60, icon: "check" },
  { id: "whitening", name: "Teeth whitening", blurb: "Custom-fit whitening that lifts shades evenly and protects sensitive teeth.", minutes: 60, icon: "spark" },
  { id: "aligners", name: "Clear aligners", blurb: "Straighter teeth with nearly invisible trays, planned from a 3D scan of your smile.", minutes: 45, icon: "align" },
  { id: "implants", name: "Dental implants", blurb: "A fixed, natural-looking replacement for a missing tooth, planned step by step.", minutes: 90, icon: "implant" },
  { id: "veneers", name: "Porcelain veneers", blurb: "Thin, lifelike shells to reshape color, length and symmetry with minimal prep.", minutes: 90, icon: "veneer" },
  { id: "emergency", name: "Emergency visit", blurb: "Pain, a chipped tooth or a lost filling. We keep room in the day to see you fast.", minutes: 30, icon: "alert" },
];

export type Dentist = {
  id: string;
  name: string;
  role: string;
  focus: string;
  initials: string;
  treats: string[];
  days: number[]; // weekdays worked
};

export const team: Dentist[] = [
  { id: "ellison", name: "Dr. Maya Ellison", role: "General and family dentistry", focus: "Gentle first visits, nervous patients and long-term care plans.", initials: "ME", treats: ["checkup", "whitening", "emergency"], days: [1, 2, 3, 4, 5] },
  { id: "okafor", name: "Dr. Daniel Okafor", role: "Implants and oral surgery", focus: "Missing teeth, bone health and precise, unhurried surgery.", initials: "DO", treats: ["implants", "emergency", "checkup"], days: [1, 2, 4, 6] },
  { id: "lindqvist", name: "Dr. Sofia Lindqvist", role: "Orthodontics and aesthetics", focus: "Aligners, veneers and smile design with natural results.", initials: "SL", treats: ["aligners", "veneers", "whitening"], days: [2, 3, 5, 6] },
];

export const faqs = [
  { q: "Do you accept walk-ins?", a: "We see walk-ins for emergencies and fit others in when the day allows, but booked visits are seen first and never wait. Booking online takes under a minute, and new patients are always welcome." },
  { q: "What should I bring to my first visit?", a: "A photo ID, your insurance card if you have one, a list of medications and any recent X-rays from your previous dentist. Arrive ten minutes early for a short form." },
  { q: "Do you take insurance?", a: "A real practice lists its accepted plans here and checks your benefits before the visit. This is a concept clinic, so the list is a placeholder." },
  { q: "How much will treatment cost?", a: "You get a written estimate after your exam, with options and timing, and nothing starts until you agree. Payment plans and financing are listed here in a real practice." },
  { q: "What if I have a dental emergency?", a: "Call us first. We keep room in each day for pain, swelling, broken or knocked-out teeth, and we will tell you what to do until you arrive." },
  { q: "I am nervous about the dentist. Can you help?", a: "Yes. We explain each step, use numbing gel before any injection, pause whenever you raise a hand and offer sedation for anxious patients." },
  { q: "What if I need to cancel or move my visit?", a: "Change it up to 24 hours ahead from the link in your confirmation email, or call us." },
];

export const shades = [
  { id: "A1", name: "Pearl", color: "#F8F4E6" },
  { id: "B1", name: "Bright porcelain", color: "#F6F0DC" },
  { id: "A2", name: "Soft ivory", color: "#F0E5C8" },
  { id: "B2", name: "Light cream", color: "#EBDDB8" },
  { id: "A3", name: "Warm ivory", color: "#E3D0A4" },
  { id: "C1", name: "Cool stone", color: "#D6D1BC" },
  { id: "D2", name: "Natural sand", color: "#D3C298" },
];

// Deterministic fake availability so the preview looks alive but stays stable.
export function isTaken(dateKey: string, dentistId: string, slot: string) {
  let h = 7;
  for (const ch of dateKey + dentistId + slot) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h % 5 === 0;
}
