import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Share_Tech_Mono } from "next/font/google";
import SmoothScroll from "@/components/providers/SmoothScroll";
import UIProvider from "@/components/providers/UIProvider";
import Overlays from "@/components/ui/Overlays";
import { BOOT_SCRIPT } from "@/lib/bootScript";
import "./globals.css";

const disp = Share_Tech_Mono({ weight: "400", subsets: ["latin"], variable: "--font-disp", display: "swap" });
const mono = JetBrains_Mono({ weight: ["400", "500"], subsets: ["latin"], variable: "--font-mono", display: "swap" });
const sans = Inter({ weight: ["400", "500", "600"], subsets: ["latin"], variable: "--font-sans", display: "swap" });

export const metadata: Metadata = {
  title: "Aryaman · AI / ML Engineer",
  description:
    "Aryaman is an AI/ML engineer building computer vision, RAG and agent systems and shipping them as real products: DeepScan, Northstar, Luna and sign-learn.",
  openGraph: {
    title: "Aryaman · AI / ML Engineer",
    description: "Computer vision, RAG and AI agents, shipped as real products.",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#060709", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${disp.variable} ${mono.variable} ${sans.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: BOOT_SCRIPT }} /></head>
      <body>
        <SmoothScroll>
          <UIProvider>
            {children}
            <Overlays />
          </UIProvider>
        </SmoothScroll>
      </body>
    </html>
  );
}
