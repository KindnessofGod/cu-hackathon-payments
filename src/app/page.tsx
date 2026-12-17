import Link from "next/link";
import { BrailleSophie, Fingerprint, Logo, Wave, mono } from "@/components/brand/Brand";
import { BooksArt, ChatArt, PayArt } from "@/components/brand/SophieArt";
import { SophieLiquid } from "@/components/brand/SophieLiquid";
import "./brand.css";
import "./home.css";

const WHATSAPP = "https://wa.me/2349161250204?text=Hi%20Sophie";
const CONTACT = "mailto:kindness@ikangrowthenterprise.com.ng";

export default function Home() {
  return (
    <div className={`pa hm ${mono.variable}`}>
      <a className="pa-skip" href="#main">Skip to content</a>
      <p className="hm-judges">No Excuses judge? <Link href="/judges">Talk to Sophie in 30 seconds →</Link></p>

      <header className="hm-nav">
        <Logo />
        <nav aria-label="Main">
          <a href="#day">What Sophie does</a>
          <a href="#safety">Safety</a>
          <a href="#where">Where to find her</a>
        </nav>
        <Link href="/judges" className="pa-btn dark sm">Talk to Sophie</Link>
      </header>

      <main id="main">
        {/* 1. HERO: meet your new employee */}
        <section className="hm-hero" aria-labelledby="h">
          <div className="hm-hero-copy">
            <p className="pa-label green">Meet your new employee</p>
            <h1 id="h">Your AI employee <em>for money.</em></h1>
            <p className="hm-lead">You talk. <b>Sophie</b> pays your bills, writes down every naira and talks to your customers.</p>
            <div className="pa-cta">
              <Link href="/judges" className="pa-btn dark">Talk to Sophie</Link>
              <a href={WHATSAPP} className="pa-btn dark-line" target="_blank" rel="noopener noreferrer">Chat on WhatsApp</a>
            </div>
            <p className="hm-trust"><span aria-hidden="true">✓</span>She can’t move your money without your fingerprint.</p>
          </div>
          <SophieLiquid />
        </section>

        {/* 2. WHAT SHE DOES */}
        <section className="hm-day" id="day" aria-labelledby="day-h">
          <h2 id="day-h" className="hm-h2 center">What Sophie <em>does.</em></h2>
          <ul className="hm-does">
            <li><PayArt /><h3>Pays your bills</h3><p>Data, light, airtime. You approve with your fingerprint.</p></li>
            <li><BooksArt /><h3>Writes down every naira</h3><p>Say what you sold or spent. She keeps the books.</p></li>
            <li><ChatArt /><h3>Talks to your customers</h3><p>She answers them, even while you sleep.</p></li>
          </ul>
        </section>

        {/* 3. ASK HER ANYTHING: the conversation */}
        <section className="hm-talk" aria-labelledby="talk-h">
          <div className="hm-talk-copy">
            <p className="pa-label lime">Ask her anything about your money</p>
            <h2 id="talk-h" className="hm-h2">You ask. <em>She answers out loud.</em></h2>
          </div>
          <div className="hm-convo" role="group" aria-label="Example conversation with Sophie">
            <p className="hm-line old"><span className="pa-label">You</span>“Where did my money go this week?”</p>
            <p className="hm-line her old"><span className="pa-label">Sophie</span>“₦18,000 on stock, ₦6,500 on transport, ₦4,000 on data.”</p>
            <p className="hm-line"><span className="pa-label">You</span>“Who still owes me?”</p>
            <p className="hm-line her"><span className="pa-label">Sophie</span>“Mama Chioma, ₦7,000. Should I remind her?”</p>
            <div className="hm-speaking" aria-hidden="true"><span className="hm-orb" /><Wave /><small>Sophie is speaking…</small></div>
          </div>
        </section>

        {/* 4. SAFETY */}
        <section className="hm-safe" id="safety" aria-labelledby="safe-h">
          <span className="hm-fp" aria-hidden="true"><Fingerprint /></span>
          <h2 id="safe-h" className="hm-h2 center">The only employee who can’t touch your money <em>without your fingerprint.</em></h2>
          <ul className="hm-rules">
            <li><b>You set her limit.</b>Anything above it, she can’t pay.</li>
            <li><b>Silence means no.</b>If you don’t approve, nothing is paid.</li>
            <li><b>Stop her anytime.</b>One tap cancels everything.</li>
          </ul>
        </section>

        {/* 5. WORKS WITH YOUR BANK */}
        <section className="hm-bank" aria-labelledby="bank-h">
          <div className="hm-bank-art" aria-hidden="true">
            <span className="hm-card b1"><small>Your bank</small><b>•••• 4821</b></span>
            <span className="hm-card b2"><small>Your wallet</small><b>•••• 7742</b></span>
            <span className="hm-arrow">→</span>
            <span className="hm-orb big" />
          </div>
          <div>
            <h2 id="bank-h" className="hm-h2">Keep your bank. <em>Sophie works on top of it.</em></h2>
            <p className="hm-sub">No new account to open.</p>
          </div>
        </section>

        {/* 6. EYES OPEN OR CLOSED */}
        <section className="hm-eyes" aria-labelledby="eyes-h">
          <BrailleSophie />
          <h2 id="eyes-h" className="hm-h2 center">If it works with your eyes closed, <em>it works for everyone.</em></h2>
          <p className="hm-sub center">Sophie was designed first with blind and visually impaired people. Every step can be done by voice.</p>
        </section>

        {/* 7. WHERE + FINAL */}
        <section className="hm-where" id="where" aria-labelledby="where-h">
          <h2 id="where-h" className="hm-h2 center">Talk to Sophie <em>today.</em></h2>
          <div className="hm-tiles">
            <Link href="/judges" className="hm-tile">
              <span className="hm-orb" aria-hidden="true" />
              <b>In your browser</b>
              <span>Talk to her out loud. About a minute, play money.</span>
            </Link>
            <a href={WHATSAPP} className="hm-tile wa" target="_blank" rel="noopener noreferrer">
              <span className="hm-wa" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"><path d="M4 20l1.4-4A8 8 0 1 1 8 18.6z" /></svg>
              </span>
              <b>On WhatsApp</b>
              <span>Send her a message. She replies in text or a voice note.</span>
            </a>
          </div>
          <p className="hm-honest">Early version. Payments run on a test network with play money.</p>
        </section>
      </main>

      <footer className="hm-foot">
        <span>© 2026 iKan Growth Enterprise · Pay Alone</span>
        <nav aria-label="Footer">
          <Link href="/judges">Try the demo</Link>
          <Link href="/wallet">Customer app</Link>
          <Link href="/merchant">Seller app</Link>
          <a href={CONTACT}>Contact</a>
        </nav>
      </footer>
    </div>
  );
}
