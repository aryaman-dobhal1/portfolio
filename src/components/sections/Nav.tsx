"use client";
import { useEffect, useState } from "react";
import { useUI } from "@/components/providers/UIProvider";
import { SoundToggle } from "@/components/ui/SoundBridge";

const fmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", second: "2-digit" });

export default function Nav() {
  const { setPaletteOpen } = useUI();
  const [time, setTime] = useState("--:--:--");
  useEffect(() => {
    const t = () => setTime(fmt.format(new Date()));
    t();
    const i = setInterval(t, 1000);
    return () => clearInterval(i);
  }, []);
  return (
    <header className="nav">
      <a className="logo" href="#top">ARYAMAN<b>/</b></a>
      <nav className="links" aria-label="Sections">
        <a href="#stack">Pipeline</a><a href="#work">Work</a><a href="#space">Space</a><a href="#faq">Need to know</a><a href="#contact">Contact</a>
      </nav>
      <span className="clock" aria-label="Local time in India">IST {time}</span>
      <SoundToggle />
      <button className="btn palbtn" type="button" onClick={() => setPaletteOpen(true)} aria-label="Open command menu">
        <span className="t">Jump to</span> <span className="kbd">⌘K</span>
      </button>
      <a className="btn solid" href="#contact">Hire me</a>
      <span className="navprog" aria-hidden="true" />
    </header>
  );
}
