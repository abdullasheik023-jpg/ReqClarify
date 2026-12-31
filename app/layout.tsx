import type { Metadata, Viewport } from "next";
import { Inter, Sora } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const sora = Sora({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-sora",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "ReqClarify — Turn vague project requests into clear briefs",
    template: "%s · ReqClarify",
  },
  description:
    "ReqClarify reads a rough project idea, shows what is missing, asks focused clarification questions, and assembles a structured project brief you can copy or download.",
  applicationName: "ReqClarify",
  keywords: [
    "project brief",
    "requirement gathering",
    "requirements clarification",
    "project scoping",
    "software specification",
  ],
  openGraph: {
    title: "ReqClarify — Turn vague project requests into clear briefs",
    description:
      "Describe a rough project idea. ReqClarify finds the gaps, asks the right questions, and writes the brief.",
    type: "website",
    siteName: "ReqClarify",
  },
};

export const viewport: Viewport = {
  themeColor: "#0b1f3a",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={cn("bg-background font-sans antialiased", inter.variable, sora.variable)}
    >
      <body className="flex min-h-dvh flex-col bg-background text-foreground">{children}</body>
    </html>
  );
}
