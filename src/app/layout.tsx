import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Share_Tech_Mono } from "next/font/google";
import SmoothScroll from "@/components/providers/SmoothScroll";
import UIProvider from "@/components/providers/UIProvider";
import Overlays from "@/components/ui/Overlays";
import "./globals.css";

const disp = Share_Tech_Mono({ weight: "400", subsets: ["latin"], variable: "--font-disp", display: "swap" });
const mono = JetBrains_Mono({ weight: ["400", "500"], subsets: ["latin"], variable: "--font-mono", display: "swap" });
const sans = Inter({ weight: ["400", "500", "600"], subsets: ["latin"], variable: "--font-sans", display: "swap" });

export const metadata: Metadata = {
  title: "Aryaman · Full-stack developer, ML + AI",
  description:
    "Aryaman is a computer science undergrad at Chitkara University building full-stack products with computer vision and LLMs: DeepScan, Northstar, Luna and sign-learn.",
  openGraph: {
    title: "Aryaman · Full-stack developer, ML + AI",
    description: "Full-stack products with computer vision and LLMs built in.",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#060709", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${disp.variable} ${mono.variable} ${sans.variable}`}>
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
