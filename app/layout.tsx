import type { Metadata, Viewport } from "next";
import { Barlow_Condensed, Manrope } from "next/font/google";
import { BotIdClient } from "botid/client";
import { pageMetadata } from "./_site/meta";
import { seo } from "@/content/seo";
import { siteContent } from "@/content/site";

import "./globals.css";

// Onzichtbare bot-controle op het terugbelformulier: bezoekers merken er niets
// van, bots worden op de server geweigerd.
//
// Het verzoekjesformulier staat hier bewust niet bij. De bot-controle hangt aan
// een script van Vercel; laadt dat niet — adblocker, haperende gast-wifi op een
// zaal — dan komt het verzoek niet eens de deur uit. Op een feest is dat erger
// dan af en toe een rare regel in de lijst, en daar staan de honeypot, de rem
// per ip en de knop "Lijst wissen" al voor.
const protectedRoutes = [
  { path: "/api/terugbellen", method: "POST" },
  { path: "/api/offerte", method: "POST" },
];

// De twee lettertypes uit het Midnight Fever-brandbook: Barlow Condensed Bold
// voor koppen, Manrope (Regular en Bold) voor lopende tekst, menu en knoppen.
// Het woordmerk zelf wordt nooit getypt: dat is altijd het logobestand uit
// /public/brand/.
const displayFont = Barlow_Condensed({
  weight: ["600", "700"],
  subsets: ["latin"],
  display: "swap",
  variable: "--font-barlow",
});

const bodyFont = Manrope({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-manrope",
});

const siteUrl = siteContent.siteUrl;
// Titel en beschrijving staan in content/seo.ts. Vervolgpagina's zetten hun
// eigen titel, beschrijving en canonieke link.
const description = seo.homeDescription;

export const metadata: Metadata = {
  // Zorgt dat links en deelafbeeldingen naar het juiste domein wijzen.
  metadataBase: new URL(siteUrl),
  ...pageMetadata({ title: seo.homeTitle, description, path: "/" }),
};

export const viewport: Viewport = {
  themeColor: "#171717",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    // suppressHydrationWarning: de boothpagina zet vóór het laden van React een
    // attribuut op <html> voor de lichte weergave.
    <html lang="nl" className={`${displayFont.variable} ${bodyFont.variable}`} suppressHydrationWarning>
      <head>
        <BotIdClient protect={protectedRoutes} />
      </head>
      <body>{children}</body>
    </html>
  );
}
