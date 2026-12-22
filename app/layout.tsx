import type { Metadata, Viewport } from "next";
import "@fontsource/caveat/500.css";
import "@fontsource/caveat/700.css";
import "@fontsource/fraunces/500.css";
import "@fontsource/fraunces/700.css";
import "@fontsource/lora/500.css";
import "@fontsource/lora/700.css";
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/700.css";
import "@fontsource/nunito/500.css";
import "@fontsource/nunito/700.css";
import "./globals.css";
import { WEDDING } from "@/lib/wedding";

// The address the site is published at: link previews need full URLs. scripts/deploy.sh sets it.
const SITE = process.env.SITE_URL ?? "https://mallikankiit.love/";
const NAMES = `${WEDDING.couple[0]} & ${WEDDING.couple[1]}`;
const WHEN = new Date(WEDDING.countdown.at).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" });
const TITLE = `${NAMES} · Wedding Invitation`;
const DESCRIPTION = `${WEDDING.hosts.replace(/ their /, " our ")}, we invite you to our wedding on ${WHEN}. Tap to open your invitation.`;
// The card shown when the link is shared (WhatsApp, iMessage…). Drawn by scripts/og.sh.
const CARD = { url: "og.jpg", width: 1200, height: 630, type: "image/jpeg", alt: `Wedding invitation: ${NAMES}, ${WHEN}` };

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: TITLE,
  description: DESCRIPTION,
  openGraph: { type: "website", url: "./", siteName: NAMES, title: TITLE, description: DESCRIPTION, locale: "en_IN", images: [CARD] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: [CARD] },
};

export const viewport: Viewport = {
  themeColor: "#ecebe7",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
