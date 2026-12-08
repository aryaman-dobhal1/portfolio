"use client";
import { profile } from "@/data/content";
import { useUI } from "@/components/providers/UIProvider";

export default function Contact() {
  const { copyEmail, setResumeOpen } = useUI();
  return (
    <section className="band contact" id="contact" aria-label="Contact">
      <div className="rule" style={{ position: "absolute", top: 0, left: 0, right: 0 }} />
      <div className="in cgrid">
        <div>
          <h2 data-split>Let&apos;s talk.</h2>
          <p className="lede" data-reveal="up">Open to internships. Email or LinkedIn gets the fastest reply.</p>
        </div>
        <div className="rows">
          <button className="crow" type="button" onClick={copyEmail} data-reveal="up"><span className="mono">Email</span><span>{profile.email}</span><span className="cp">Copy</span></button>
          <a className="crow" href={profile.linkedin} target="_blank" rel="noopener noreferrer" data-reveal="up"><span className="mono">LinkedIn</span><span>{profile.linkedinLabel} ↗</span></a>
          <a className="crow" href={profile.github} target="_blank" rel="noopener noreferrer" data-reveal="up"><span className="mono">GitHub</span><span>{profile.githubLabel} ↗</span></a>
          <button className="crow" type="button" onClick={() => setResumeOpen(true)} data-reveal="up"><span className="mono">Resume</span><span>View PDF ↗</span></button>
        </div>
      </div>
    </section>
  );
}
