"use client";
import * as Dialog from "@radix-ui/react-dialog";
import { profile } from "@/data/content";
import { useUI } from "@/components/providers/UIProvider";

export default function ResumeDialog() {
  const { resumeOpen, setResumeOpen } = useUI();
  return (
    <Dialog.Root open={resumeOpen} onOpenChange={setResumeOpen}>
      <Dialog.Portal>
        <Dialog.Overlay className="overlay" />
        <Dialog.Content className="dlg sm" aria-describedby={undefined}>
          <div className="dlg-bar">
            <Dialog.Title className="sp" style={{ font: "inherit", margin: 0 }}>resume.pdf</Dialog.Title>
            <a href={profile.resume} download="Aryaman-Resume.pdf">Download ↓</a>
            <Dialog.Close>Close ✕</Dialog.Close>
          </div>
          <div className="dlg-body" style={{ padding: 0 }} data-lenis-prevent>
            <iframe src={profile.resume} title="Aryaman's resume" />
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
