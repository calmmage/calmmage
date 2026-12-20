import type {Metadata} from "next"
import Script from "next/script"
import {GeistSans} from "geist/font/sans"
import {GeistMono} from "geist/font/mono"
import {copy} from "@/lib/i18n"
import {site} from "@/lib/site"
import {TipLayer} from "@/components/tip-layer"
import {PageSwipe} from "@/components/nav/page-swipe"
import {LandingGlow} from "@/components/landing-glow"
import {SiteLog} from "@/components/site-log"
import "./globals.css"

const en = copy.en

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: en.ogTitle,
    template: `%s · ${en.ogTitle}`,
  },
  description: en.ogDescription,
  openGraph: {
    title: en.ogTitle,
    description: en.ogDescription,
    url: site.url,
    siteName: "Calmmage",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: en.ogTitle,
    description: en.ogDescription,
  },
  generator: "calmmage.com",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  // actually-works 2.4 «above 500 ms, either warn or fail»: no headers() here, so every page can be served static
  // from the edge (was rendered per request, ~250 ms to the first byte). /ru sets its lang in app/ru/layout.tsx.
  return (
    <html lang="en">
      <body className={`font-sans ${GeistSans.variable} ${GeistMono.variable}`}>
        {children}
        <TipLayer />
        <PageSwipe />
        <LandingGlow />
        <SiteLog />
        <Script src="https://telemetry.calmmage.com/t.js" data-site="calmmage.com" strategy="afterInteractive" />
      </body>
    </html>
  )
}
