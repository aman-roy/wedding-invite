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

export const metadata: Metadata = {
  title: `${WEDDING.couple[0]} & ${WEDDING.couple[1]} · wedding invite`,
  description: "You are invited. Open the pop-up book.",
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
