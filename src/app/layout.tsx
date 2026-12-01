import type { Metadata, Viewport } from "next";
import { isSimulated } from "@/lib/op";
import { currentCustomer } from "@/lib/http";
import localFont from "next/font/local";
import "./globals.css";
import "./app-v5.css";

// Fonts are files in this repo (SIL OFL, see public/fonts): nothing is fetched from Google.
const sans = localFont({ src: "./fonts/inter-latin-wght-normal.woff2", weight: "100 900", variable: "--font-sans", display: "swap" });
const serif = localFont({
  src: [
    { path: "./fonts/instrument-serif-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "./fonts/instrument-serif-latin-400-italic.woff2", weight: "400", style: "italic" },
  ],
  variable: "--font-serif",
  display: "swap",
});

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Pay Alone",
  description: "The voice payment app that gives people who are blind, elderly or can't read financial autonomy. Built on Open Payments.",
  appleWebApp: { capable: true, title: "Pay Alone", statusBarStyle: "default" },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#f6f3ec" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const demo = !isSimulated() && Boolean((await currentCustomer().catch(() => null))?.demo);
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable}`}>
      <body className={isSimulated() ? "simulated" : undefined}>
        {isSimulated() && (
          <div className="banner" role="note">
            SIMULATED: pretend wallet. No Open Payments calls are being made.
          </div>
        )}
        {demo && (
          <div className="banner" role="note">
            SIMULATED DEMO: pretend wallet, play money. No real money moves.
          </div>
        )}
        {children}
      </body>
    </html>
  );
}
