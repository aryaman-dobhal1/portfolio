"use client";
import { useState } from "react";
import { ScrollTrigger, useGSAP } from "@/lib/gsap";

export const SECTIONS: [string, string][] = [["top", "Intro"], ["stack", "Pipeline"], ["work", "Work"], ["space", "Space"], ["faq", "Need to know"], ["contact", "Contact"]];

/** Fixed section index on wide screens; also marks the matching nav link. */
export default function Rail() {
  const [on, setOn] = useState("top");
  useGSAP(() => {
    SECTIONS.forEach(([id]) => {
      const el = document.getElementById(id === "top" ? "hero" : id);
      if (!el) return;
      ScrollTrigger.create({ trigger: el, start: "top 50%", end: "bottom 50%", onToggle: (s) => s.isActive && setOn(id) });
    });
  });
  useGSAP(() => {
    document.querySelectorAll<HTMLAnchorElement>(".links a").forEach((a) => a.classList.toggle("on", a.getAttribute("href") === `#${on}`));
  }, { dependencies: [on] });
  return (
    <nav className="rail" aria-label="Section index">
      {SECTIONS.map(([id, label]) => (
        <a key={id} href={`#${id}`} className={on === id ? "on" : ""} aria-current={on === id ? "true" : undefined}>{label}<i /></a>
      ))}
    </nav>
  );
}
