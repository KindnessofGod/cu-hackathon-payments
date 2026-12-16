import Link from "next/link";
import "../landing.css";
import "../landing-sections.css";
import "../landing-pos.css";

export const metadata = { title: "Judges: talk to Pay Alone", description: "Try the Pay Alone voice AI finance agent yourself. No sign-up, nothing to copy or paste." };

const WHATSAPP = "https://wa.me/2349161250204?text=Hi%20Pay%20Alone";

export default function Judges() {
  return (
    <div className="lp">
      <header className="lp-nav">
        <div className="lp-nav-in">
          <Link href="/" className="brand" style={{ textDecoration: "none", color: "inherit" }}>Pay Alone</Link>
          <div className="nav-actions"><Link href="/" className="button secondary">Home</Link></div>
        </div>
      </header>
      <main id="main" style={{ maxWidth: "none", padding: 0 }}>
        <div className="lp-wrap jg">
          <p className="kicker">For No Excuses judges</p>
          <h1>Talk to Pay Alone. <em>Yourself.</em></h1>
          <p className="lede">Pay Alone is a voice AI finance agent: it pays, buys, keeps your books and closes sales. Pick a way in. There is no sign-up and nothing to copy or paste.</p>
          <div className="paths">
            <section className="path main" aria-labelledby="p1">
              <span className="tag live">About 1 minute · play money</span>
              <h2 id="p1">Talk to it in your browser</h2>
              <ol>
                <li>Tap <b>Open the voice demo</b>, then <b>Start demo</b>. Live voice turns on by itself.</li>
                <li>You get a customer and a seller on one screen. Send a payment request from the seller.</li>
                <li>The customer app speaks the request. Answer out loud, or touch to approve.</li>
              </ol>
              <div className="say" aria-label="Things to say"><span>“Pay”</span><span>“Refuse”</span><span>“How much do I have left?”</span></div>
              <Link href="/demo" className="button lime">Open the voice demo</Link>
            </section>
            <section className="path" aria-labelledby="p2">
              <span className="tag live">One tap · real chat</span>
              <h2 id="p2">Or message it on WhatsApp</h2>
              <p>Tap the button and WhatsApp opens with the message already typed. Just press send, then try:</p>
              <div className="say"><span>Buy ₦500 MTN data</span><span>Pay my DSTV</span><span>What can you do?</span></div>
              <a href={WHATSAPP} className="button" target="_blank" rel="noopener noreferrer">Chat on WhatsApp</a>
            </section>
          </div>
          <p className="note">Honest status: payments and approval run on a test network with play money. Voice in the demo is live. Books and selling by voice are in build, so the website shows them as examples. The AI never approves a payment; only you do, by fingerprint or touch.</p>
        </div>
      </main>
    </div>
  );
}
