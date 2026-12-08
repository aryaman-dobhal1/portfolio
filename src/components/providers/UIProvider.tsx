"use client";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { caseById, profile, type PreviewKey } from "@/data/content";
import { useSmoothScroll } from "./SmoothScroll";

type UI = {
  caseId: PreviewKey | null;
  openCase: (id: PreviewKey) => void;
  setCase: (id: PreviewKey | null) => void;
  paletteOpen: boolean;
  setPaletteOpen: (v: boolean) => void;
  resumeOpen: boolean;
  setResumeOpen: (v: boolean) => void;
  toast: (msg: string) => void;
  copyEmail: () => void;
  toastMsg: string | null;
};
const Ctx = createContext<UI | null>(null);
export const useUI = () => {
  const v = useContext(Ctx);
  if (!v) throw new Error("useUI outside UIProvider");
  return v;
};

export default function UIProvider({ children }: { children: ReactNode }) {
  const [caseId, setCaseId] = useState<PreviewKey | null>(null);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const { lenis } = useSmoothScroll();

  const toast = useCallback((msg: string) => {
    setToastMsg(msg);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToastMsg(null), 2200);
  }, []);

  const copyEmail = useCallback(() => {
    navigator.clipboard?.writeText(profile.email).then(() => toast("Email copied"), () => toast(profile.email));
  }, [toast]);

  const setCase = useCallback((id: PreviewKey | null) => {
    setCaseId(id);
    const url = id ? `#case-${id}` : window.location.pathname + window.location.search;
    window.history.replaceState(null, "", url);
  }, []);
  const openCase = useCallback((id: PreviewKey) => setCase(id), [setCase]);

  // Deep links: #case-deepscan opens that case study.
  useEffect(() => {
    const read = () => {
      const m = window.location.hash.match(/^#case-([a-z]+)$/);
      if (m && caseById(m[1])) setCaseId(m[1] as PreviewKey);
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);

  // Pause smooth scrolling while any dialog is open.
  const anyOpen = !!caseId || paletteOpen || resumeOpen;
  useEffect(() => {
    if (!lenis) return;
    if (anyOpen) lenis.stop(); else lenis.start();
  }, [anyOpen, lenis]);

  // ⌘K, Ctrl+K or "/" opens the command menu.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = /INPUT|TEXTAREA/.test((document.activeElement as HTMLElement | null)?.tagName ?? "");
      if ((e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <Ctx.Provider value={{ caseId, openCase, setCase, paletteOpen, setPaletteOpen, resumeOpen, setResumeOpen, toast, copyEmail, toastMsg }}>
      {children}
    </Ctx.Provider>
  );
}
