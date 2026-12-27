import Hero from "@/components/Hero";
import Bother from "@/components/Bother";
import ShadeGuide from "@/components/ShadeGuide";
import { Cta, Faq, Marquee, Patients, Team, Treatments, Visit } from "@/components/Sections";
import { clinic } from "@/config/clinic";

export default function Home() {
  const ld = {
    "@context": "https://schema.org",
    "@type": "Dentist",
    name: clinic.name,
    description: clinic.description,
    telephone: clinic.phone,
    address: { "@type": "PostalAddress", streetAddress: clinic.address[0], addressLocality: "Austin", addressRegion: "TX" },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <Hero />
      <Marquee />
      <Bother />
      <Treatments />
      <ShadeGuide />
      <Visit />
      <Team />
      <Patients />
      <Faq />
      <Cta />
    </>
  );
}
