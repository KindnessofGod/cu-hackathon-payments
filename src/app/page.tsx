import Link from "next/link";
import { BraillePay, Fingerprint, PhoneTalk, Wave, Wordmark } from "@/components/brand/Brand";
import "./brand.css";

const WHATSAPP = "https://wa.me/2349161250204?text=Hi%20Pay%20Alone";
const CONTACT = "mailto:kindness@ikangrowthenterprise.com.ng";

export default function Home() {
  return (
    <div className="br">
      <a className="br-skip" href="#main">Skip to content</a>
      <p className="br-judges">No Excuses judge? <Link href="/judges">Talk to Pay Alone in 30 seconds →</Link></p>

      <header className="br-nav">
        <Wordmark />
        <nav aria-label="Main">
          <a href="#jobs">What it does</a>
          <a href="#safety">Safety</a>
        </nav>
        <Link href="/judges" className="br-btn lime sm">Try it</Link>
      </header>

      <main id="main">
        {/* HERO */}
        <section className="br-hero" aria-labelledby="h">
          <div className="br-hero-copy">
            <p className="br-eyebrow">Voice AI finance agent</p>
            <h1 id="h">Just <em>talk.</em></h1>
            <Wave className="hero" />
            <p className="br-lead">Your own finance team, in your phone.<br />It pays, buys, keeps your books and closes sales.</p>
            <div className="br-cta">
              <Link href="/judges" className="br-btn lime">Talk to it now</Link>
              <a href={WHATSAPP} className="br-btn ghost" target="_blank" rel="noopener noreferrer">WhatsApp</a>
            </div>
          </div>
          <PhoneTalk />
        </section>

        {/* THREE JOBS */}
        <section className="br-jobs" id="jobs" aria-labelledby="jobs-h">
          <h2 id="jobs-h" className="br-h2">One voice. <em>Three jobs.</em></h2>
          <div className="br-tiles">
            <article className="br-tile t-pay">
              <div className="art" aria-hidden="true">
                <div className="bub you">“Pay my DSTV.”</div>
                <div className="rcpt"><span className="br-tick">✓</span><b>₦9,000</b><small>DSTV · Paid</small></div>
              </div>
              <h3>Pays.</h3>
              <p>Bills, airtime, data. You approve.</p>
              <span className="br-tag live">Live in the demo</span>
            </article>
            <article className="br-tile t-books">
              <div className="art" aria-hidden="true">
                <div className="bub you">“What did I make this week?”</div>
                <svg className="chart" viewBox="0 0 200 90">
                  {[34, 52, 40, 66, 58, 80, 72].map((h, i) => (
                    <rect key={i} x={8 + i * 27} y={90 - h} width="18" height={h} rx="4" />
                  ))}
                </svg>
                <div className="profit">Real profit <b>₦62,500</b></div>
              </div>
              <h3>Tracks.</h3>
              <p>Every naira, in plain words.</p>
              <span className="br-tag build">In build · example</span>
            </article>
            <article className="br-tile t-sell">
              <div className="art" aria-hidden="true">
                <div className="bub them">Is the ankara still available?</div>
                <div className="bub agent">Yes! ₦12,000. Tap to pay.</div>
                <div className="paid"><span className="br-tick">✓</span> ₦12,000 received</div>
              </div>
              <h3>Sells.</h3>
              <p>Answers customers. Closes the sale.</p>
              <span className="br-tag build">In build · example</span>
            </article>
          </div>

          <div className="br-loop" role="img" aria-label="The money loop: money out, money tracked, money in. One agent in the middle.">
            <svg viewBox="0 0 240 240" aria-hidden="true">
              <circle cx="120" cy="120" r="96" className="ring" />
              <g className="orbit"><circle cx="120" cy="24" r="7" className="runner" /></g>
            </svg>
            <span className="node n1">Out</span>
            <span className="node n2">Tracked</span>
            <span className="node n3">In</span>
            <span className="core" aria-hidden="true"><Wave bars={[6, 12, 18, 10, 16, 8]} /></span>
          </div>
        </section>

        {/* BUILT FOR HER */}
        <section className="br-for" aria-labelledby="for-h">
          <BraillePay />
          <h2 id="for-h" className="br-h2">Built first for <em>blind</em> people.</h2>
          <p className="br-sub">Made for anyone who’d rather talk than tap.</p>
          <ul className="br-people">
            <li><span className="ic" aria-hidden="true">◉</span>Blind and low vision</li>
            <li><span className="ic" aria-hidden="true">◎</span>Small business owners</li>
            <li><span className="ic" aria-hidden="true">○</span>Everyone else</li>
          </ul>
          <blockquote className="br-quote">
            “She did not just need to pay. She needed someone to keep her accounts and handle her customers.”
            <cite>Agbo Kindness, founder</cite>
          </blockquote>
        </section>

        {/* SAFETY */}
        <section className="br-safe" id="safety" aria-labelledby="safe-h">
          <div className="fp-wrap" aria-hidden="true">
            <span className="ripple" /><span className="ripple r2" />
            <Fingerprint className="fp-big" />
          </div>
          <div>
            <h2 id="safe-h" className="br-h2">The AI never moves <em>your money.</em></h2>
            <p className="br-sub">Only you approve. Fingerprint or touch.</p>
            <ul className="br-rules">
              <li><b>Your limit</b>Your wallet blocks anything above it.</li>
              <li><b>Silence = no</b>Do nothing, nothing is paid.</li>
              <li><b>One-tap stop</b>Cancel everything at once.<small> (Simulated on the test wallet.)</small></li>
            </ul>
          </div>
        </section>

        {/* STATUS */}
        <section className="br-status" aria-labelledby="st-h">
          <h2 id="st-h" className="br-small-h">What is real today</h2>
          <ul>
            <li className="live">Payments and approval · test network, play money</li>
            <li className="live">Live voice in the demo</li>
            <li className="sim">One-device demo uses a pretend wallet</li>
            <li className="next">Books, selling and bills by voice · in build</li>
          </ul>
        </section>

        {/* FINALE */}
        <section className="br-final" aria-labelledby="go-h">
          <Wave className="final" />
          <h2 id="go-h">Say something.</h2>
          <div className="br-cta center">
            <Link href="/judges" className="br-btn dark">Talk to Pay Alone</Link>
            <a href={WHATSAPP} className="br-btn outline" target="_blank" rel="noopener noreferrer">Chat on WhatsApp</a>
          </div>
        </section>
      </main>

      <footer className="br-foot">
        <span>© 2026 iKan Growth Enterprise · Pay Alone</span>
        <nav aria-label="Footer">
          <Link href="/wallet">Customer app</Link>
          <Link href="/merchant">Seller app</Link>
          <Link href="/demo">Demo</Link>
          <a href={CONTACT}>Contact</a>
        </nav>
      </footer>
    </div>
  );
}
