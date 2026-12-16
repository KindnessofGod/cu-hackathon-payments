import Link from "next/link";
import { Wave, Wordmark } from "@/components/brand/Brand";
import "../brand.css";

export const metadata = { title: "Judges: talk to Pay Alone", description: "Try the Pay Alone voice AI finance agent yourself. No sign-up, nothing to copy or paste." };

const WHATSAPP = "https://wa.me/2349161250204?text=Hi%20Pay%20Alone";

export default function Judges() {
  return (
    <div className="br jg">
      <a className="br-skip" href="#main">Skip to content</a>
      <header className="br-nav">
        <Link href="/" aria-label="Pay Alone home" className="br-home"><Wordmark /></Link>
        <Link href="/" className="br-btn ghost sm">Home</Link>
      </header>
      <main id="main">
        <section className="jg-hero" aria-labelledby="h">
          <p className="br-eyebrow">For No Excuses judges</p>
          <h1 id="h">Talk to it. <em>Yourself.</em></h1>
          <p className="br-lead">No sign-up. Nothing to copy. Play money.</p>
        </section>

        <div className="jg-paths">
          <section className="jg-card voice" aria-labelledby="p1">
            <span className="jg-ic" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></svg>
            </span>
            <h2 id="p1">In your browser</h2>
            <Wave className="jcard" />
            <ol className="jg-steps">
              <li>Tap <b>Start demo</b></li>
              <li>Send a request from the seller</li>
              <li>Answer out loud</li>
            </ol>
            <p className="jg-say" aria-label="Things to say">“Pay” · “Refuse” · “How much is left?”</p>
            <Link href="/demo" className="br-btn lime">Open the voice demo</Link>
            <span className="br-tag live">About 1 minute</span>
          </section>

          <section className="jg-card wa" aria-labelledby="p2">
            <span className="jg-ic" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"><path d="M4 20l1.4-4A8 8 0 1 1 8 18.6z" /></svg>
            </span>
            <h2 id="p2">On WhatsApp</h2>
            <div className="jg-chat" aria-hidden="true">
              <span className="bub you">Hi Pay Alone</span>
              <span className="bub agent">Hi! What can I buy for you?</span>
            </div>
            <p className="jg-say" aria-label="Things to try">“Buy ₦500 MTN data” · “Pay my DSTV”</p>
            <a href={WHATSAPP} className="br-btn wa" target="_blank" rel="noopener noreferrer">Open WhatsApp</a>
            <span className="br-tag live">One tap · message is pre-typed</span>
          </section>
        </div>

        <p className="jg-note">Test network, play money. Books and selling are in build. The AI never approves a payment. Only you do.</p>
      </main>
    </div>
  );
}
