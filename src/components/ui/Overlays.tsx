"use client";
import Cursor from "./Cursor";
import CommandMenu from "./CommandMenu";
import CaseDialog from "./CaseDialog";
import ResumeDialog from "./ResumeDialog";
import SoundBridge from "./SoundBridge";
import { useUI } from "@/components/providers/UIProvider";

export default function Overlays() {
  const { toastMsg } = useUI();
  return (
    <>
      <Cursor />
      <SoundBridge />
      <CommandMenu />
      <CaseDialog />
      <ResumeDialog />
      <div className={`toast${toastMsg ? " on" : ""}`} role="status" aria-live="polite">{toastMsg}</div>
    </>
  );
}
