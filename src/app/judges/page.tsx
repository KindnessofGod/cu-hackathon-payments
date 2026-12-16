import Image from "next/image";
import Link from "next/link";
import { Label, Logo, Status, Wave, mono } from "@/components/brand/Brand";
import "../brand.css";

export const metadata = { title: "Judges: talk to Pay Alone", description: "Try the Pay Alone voice AI finance agent yourself. No sign-up, nothing to copy or paste." };

const WHATSAPP = "https://wa.me/2349161250204?text=Hi%20Pay%20Alone";

export default function Judges() {
  return (
    <div className={`pa jg ${mono.variable}`}>
      <a className="pa-skip" href="#main">Skip to content</a>
      <main id="main">
        <section className="pa-hero jg-hero" aria-labelledby="h">
          <Image src="/brand/pay.webp" alt="" fill priority sizes="100vw" className="pa-hero-img" />
          <div className="pa-hero-shade" aria-hidden="true" />
          <header className="pa-nav">
            <Link href="/" className="pa-home" aria-label="Pay Alone home"><Logo /></Link>
            <Link href="/" className="pa-btn line sm">Home</Link>
          </header>
          <div className="pa-hero-copy">
            <Label className="lime">For No Excuses judges</Label>
            <h1 id="h">Talk to it.<br /><em>Yourself.</em></h1>
            <p className="pa-lead">No sign-up. Nothing to copy. Play money.</p>
          </div>
        </section>

        <div className="jg-paths">
          <section className="jg-card voice" aria-labelledby="p1">
            <Label className="green">1 · In your browser · about 1 minute</Label>
            <h2 id="p1">Talk to the app</h2>
            <Wave className="dark" />
            <ol className="jg-steps">
              <li>Tap <b>Start demo</b></li>
              <li>Send a request from the seller</li>
              <li>Answer out loud</li>
            </ol>
            <p className="jg-say" aria-label="Things to say">“Pay” · “Refuse” · “How much is left?”</p>
            <Link href="/demo" className="pa-btn dark">Open the voice demo</Link>
          </section>

          <section className="jg-card wa" aria-labelledby="p2">
            <Label className="lime">2 · On WhatsApp · one tap</Label>
            <h2 id="p2">Message Sophie</h2>
            <div className="jg-chat" aria-hidden="true">
              <span className="me">Hi Pay Alone</span>
              <span className="her">Hi! What can I buy for you?</span>
            </div>
            <p className="jg-say" aria-label="Things to try">“Buy ₦500 MTN data” · “Pay my DSTV”</p>
            <a href={WHATSAPP} className="pa-btn wa" target="_blank" rel="noopener noreferrer">Open WhatsApp</a>
            <Status k="live">The message is already typed</Status>
          </section>
        </div>

        <p className="jg-note">Test network, play money. Books and selling are coming. The AI never approves a payment. Only you do.</p>
      </main>
    </div>
  );
}
