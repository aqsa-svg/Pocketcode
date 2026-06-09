import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  variable: "--font-inter",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://pocketcode.app"),
  title: "PocketCode — Control Claude Code from your phone | Remote AI coding",
  description:
    "Drive your Claude Code sessions from anywhere. End-to-end encrypted, real-time, self-hostable. Run agents on your machine, approve and monitor from your pocket.",
  keywords: [
    "claude code mobile",
    "claude code remote",
    "claude code on phone",
    "ai coding agent mobile",
    "remote claude code client",
  ],
  authors: [{ name: "PocketCode" }],
  openGraph: {
    title: "PocketCode — Claude Code in your pocket",
    description:
      "Control your Claude Code sessions from your phone. End-to-end encrypted, real-time, free.",
    type: "website",
    url: "https://pocketcode.app",
    siteName: "PocketCode",
  },
  twitter: {
    card: "summary_large_image",
    title: "PocketCode — Claude Code in your pocket",
    description:
      "Control your Claude Code sessions from your phone. End-to-end encrypted, real-time, free.",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#07080c",
};

// Set theme before paint to avoid a flash of the wrong color scheme.
const themeScript = `
(function(){try{
  var s=localStorage.getItem('theme');
  var t=s||((window.matchMedia&&window.matchMedia('(prefers-color-scheme: light)').matches)?'light':'dark');
  document.documentElement.setAttribute('data-theme',t);
}catch(e){document.documentElement.setAttribute('data-theme','dark');}})();
`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-theme="dark" className={`${inter.variable} ${mono.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
