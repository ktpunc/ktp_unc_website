import { Navbar, Footer, PageHero } from "@/components";
import { TooltipProvider } from "@/components/ui/tooltip";
import About from "./about";
import Pillars from "./pillars";
import Testimonials from "./testimonials";
import Companies from "./companies";

export default function AboutPage() {
  return (
    <TooltipProvider delayDuration={200}>
      <Navbar />
      <PageHero
        eyebrow="Eta Chapter"
        title="About Kappa Theta Pi at UNC"
        description="KTP was founded in 2012 as the country's first professional technology fraternity. We're its chapter at UNC-Chapel Hill."
        image="/image/bell-tower.jpg"
      />
      <About />
      <Pillars />
      <Testimonials />
      <Companies />
      <Footer />
    </TooltipProvider>
  );
}
