import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { QueryProvider } from "@/components/providers/QueryProvider";
import { PwaRegistrar } from "@/components/providers/PwaRegistrar";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#09090B",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: "PulseSports — Suivi Sportif Multi-Sports en Temps Réel",
  description:
    "Scores en direct, calendriers et classements officiels en temps réel : Football (Ligue 1, Premier League, La Liga, Serie A, Bundesliga, Coupes UEFA), NBA et Tennis (ATP & WTA).",
  manifest: "/manifest.webmanifest",
  applicationName: "PulseSports",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "PulseSports",
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="fr"
      className={`${inter.variable} ${jetbrainsMono.variable} dark`}
    >
      <body className="font-sans bg-[#09090B] text-zinc-100 antialiased selection:bg-emerald-500/30 selection:text-emerald-200">
        <PwaRegistrar />
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  );
}
