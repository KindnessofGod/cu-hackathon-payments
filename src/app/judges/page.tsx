import Link from "next/link";
import { Label, Logo, mono } from "@/components/brand/Brand";
import { TalkChoice } from "@/components/brand/TalkChoice";
import "../brand.css";

export const metadata = { title: "Judges: talk to Pay Alone", description: "Try the Pay Alone voice AI finance agent yourself. No sign-up, nothing to copy or paste." };

export default function Judges() {
  return (
    <div className={`pa jg ${mono.variable}`}>
      <a className="pa-skip" href="#main">Skip to content</a>
      <main id="main">
        <section className="pa-hero jg-hero" aria-labelledby="h">
          <span className="pa-orb jg-orb" aria-hidden="true" />
          <header className="pa-nav">
            <Link href="/" className="pa-home" aria-label="Pay Alone home"><Logo /></Link>
            <Link href="/" className="pa-btn line sm">Home</Link>
          </header>
          <div className="pa-hero-copy">
            <Label className="lime">For No Excuses judges</Label>
            <h1 id="h">Talk to her.<br /><em>Yourself.</em></h1>
            <p className="pa-lead">Pick Personal or Business. No sign-up, play money.</p>
          </div>
        </section>

        <TalkChoice />

        <p className="jg-note">Test network, play money. The AI never approves a payment. Only you do.</p>
      </main>
    </div>
  );
}
