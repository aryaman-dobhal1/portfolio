import Nav from "@/components/sections/Nav";
import Hero from "@/components/sections/Hero";
import Toolkit from "@/components/sections/Toolkit";
import FieldMount from "@/components/three/FieldMount";
import Stack from "@/components/sections/Stack";
import Work from "@/components/sections/Work";
import Faq from "@/components/sections/Faq";
import Space from "@/components/sections/Space";
import Contact from "@/components/sections/Contact";
import ScrollFX from "@/components/ui/ScrollFX";
import Rail from "@/components/ui/Rail";

export default function Page() {
  return (
    <>
      <FieldMount />
      <Nav />
      <Rail />
      <main id="top">
        <Hero />
        <Toolkit />
        <Stack />
        <Work />
        <Space />
        <Faq />
        <Contact />
      </main>
      <footer>
        <span>© 2026 Aryaman</span>
        <span>Built with Next.js, React Three Fiber, GSAP and Lenis</span>
      </footer>
      <ScrollFX />
    </>
  );
}
