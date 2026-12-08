import Nav from "@/components/sections/Nav";
import Hero from "@/components/sections/Hero";
import Marquee from "@/components/sections/Marquee";
import Stack from "@/components/sections/Stack";
import Work from "@/components/sections/Work";
import Faq from "@/components/sections/Faq";
import Contact from "@/components/sections/Contact";
import ScrollFX from "@/components/ui/ScrollFX";
import Rail from "@/components/ui/Rail";

export default function Page() {
  return (
    <>
      <Nav />
      <Rail />
      <main id="top">
        <Hero />
        <Marquee />
        <Stack />
        <Work />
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
