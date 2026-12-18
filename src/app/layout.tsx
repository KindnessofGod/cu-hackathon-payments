import type { Metadata, Viewport } from "next";
import { isSimulated } from "@/lib/op";
import { currentCustomer } from "@/lib/http";
import { Inter, Instrument_Serif } from "next/font/google";
import "./globals.css";
import "./app-v5.css";
import { Analytics } from "@vercel/analytics/next";
import ReadAloud from "@/components/ReadAloud";
import LegalFooter from "@/components/legal/LegalFooter";

const sans = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-serif", display: "swap" });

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
        <ReadAloud />
        {children}
        {/* Honest label, kept small and at the bottom so it never sits on top of the page. */}
        {isSimulated() && (
          <p className="banner banner-foot" role="note">
            Simulated: pretend wallet. No Open Payments calls are being made.
          </p>
        )}
        {demo && (
          <p className="banner banner-foot" role="note">
            Demo: pretend wallet, play money. No real money moves.
          </p>
        )}
        <LegalFooter />
        <Analytics />
      </body>
    </html>
  );
}
