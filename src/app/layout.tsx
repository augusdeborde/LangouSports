import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { QueryProvider } from "@/components/providers/QueryProvider";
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

export const metadata: Metadata = {
  title: "PulseSports — Suivi Sportif Multi-Sports en Temps Réel",
  description:
    "Scores en direct, calendriers et classements officiels en temps réel : Football (Ligue 1, Premier League, La Liga, Serie A, Bundesliga, Coupes UEFA), NBA et Tennis (ATP & WTA).",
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
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  );
}
