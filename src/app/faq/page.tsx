import { Navbar, Footer, PageHero } from "@/components";
import FAQ from "./faq";

export default function FAQPage() {
  return (
    <>
      <Navbar />
      <PageHero
        eyebrow="Recruitment"
        title="Frequently asked questions"
        description="Eligibility, time commitment, and what the process looks like."
        image="/image/south-building.jpg"
      />
      <FAQ />
      <Footer />
    </>
  );
}
