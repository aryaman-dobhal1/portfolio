"use client";
import { Command } from "cmdk";
import { cases, profile } from "@/data/content";
import { useUI } from "@/components/providers/UIProvider";
import { useSmoothScroll } from "@/components/providers/SmoothScroll";

const sections = [["Top", "#top"], ["The pipeline", "#stack"], ["Selected work", "#work"], ["Latent space", "#space"], ["Need to know", "#faq"], ["Contact", "#contact"]];

export default function CommandMenu() {
  const { paletteOpen, setPaletteOpen, openCase, copyEmail, setResumeOpen } = useUI();
  const { scrollTo } = useSmoothScroll();
  const run = (fn: () => void) => { setPaletteOpen(false); setTimeout(fn, 60); };
  return (
    <Command.Dialog open={paletteOpen} onOpenChange={setPaletteOpen} label="Command menu" overlayClassName="overlay" contentClassName="pal" loop>
      <Command.Input placeholder="Jump to a section or project…" />
      <Command.List data-lenis-prevent>
        <Command.Empty>No matches.</Command.Empty>
        <Command.Group heading="Sections">
          {sections.map(([t, h]) => (
            <Command.Item key={h} value={t} onSelect={() => run(() => scrollTo(h))}>{t}<span>Section</span></Command.Item>
          ))}
        </Command.Group>
        <Command.Group heading="Case studies">
          {cases.map((c) => (
            <Command.Item key={c.id} value={`${c.name} ${c.kind}`} onSelect={() => run(() => openCase(c.id))}>{c.name}<span>{c.kind}</span></Command.Item>
          ))}
        </Command.Group>
        <Command.Group heading="Actions">
          <Command.Item value="copy email" onSelect={() => run(copyEmail)}>Copy email address<span>{profile.email}</span></Command.Item>
          <Command.Item value="resume cv" onSelect={() => run(() => setResumeOpen(true))}>View resume<span>PDF</span></Command.Item>
          <Command.Item value="github" onSelect={() => run(() => window.open(profile.github, "_blank", "noopener"))}>Open GitHub<span>{profile.githubLabel}</span></Command.Item>
          <Command.Item value="linkedin" onSelect={() => run(() => window.open(profile.linkedin, "_blank", "noopener"))}>Open LinkedIn<span>{profile.linkedinLabel}</span></Command.Item>
        </Command.Group>
      </Command.List>
    </Command.Dialog>
  );
}
