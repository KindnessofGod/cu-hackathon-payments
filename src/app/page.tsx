import Link from "next/link";
import { BrailleSophie, Fingerprint, Logo, Wave, mono } from "@/components/brand/Brand";
import { BooksArt, ChatArt, PayArt } from "@/components/brand/SophieArt";
import { SophieLottie } from "@/components/brand/SophieLottie";
import "./brand.css";
import "./home2.css";

const WHATSAPP = "https://wa.me/2349161250204?text=Hi%20Sophie";
const CONTACT = "mailto:kindness@ikangrowthenterprise.com.ng";

export default function Home() {
  return (
    <div className={`pa hx ${mono.variable}`}>
      <a className="pa-skip" href="#main">Skip to content</a>

      <header className="hx-nav">
        <div className="hx-wrap hx-nav-in">
          <Link href="/" className="hx-logo" aria-label="Pay Alone home"><Logo /></Link>
          <nav aria-label="Main">
            <a href="#does">What she does</a>
            <a href="#safety">Safety</a>
            <a href="#access">Accessibility</a>
          </nav>
          <div className="hx-nav-cta">
            <Link href="/judges" className="hx-link">Judges</Link>
            <Link href="/judges" className="hx-btn dark">Talk to Sophie</Link>
          </div>
        </div>
      </header>

      <main id="main">
        {/* HERO: one focal point, centered */}
        <section className="hx-hero" aria-labelledby="h">
          <div className="hx-wrap hx-center">
            <p className="hx-pill"><span className="hx-dot" aria-hidden="true" />Meet Sophie, your AI employee for money</p>
            <h1 id="h">Talk. Sophie handles the money work.</h1>
            <p className="hx-lead">She pays your bills, keeps your books and answers your customers. By voice, in your language.</p>
            <div className="hx-ctas">
              <Link href="/judges" className="hx-btn lime lg">Talk to Sophie</Link>
              <a href={WHATSAPP} className="hx-btn ghost lg" target="_blank" rel="noopener noreferrer">Chat on WhatsApp</a>
            </div>
            <p className="hx-fine"><Fingerprint className="hx-fp" /> Nothing moves without your fingerprint.</p>
          </div>
          <div className="hx-wrap">
            <div className="hx-stage"><SophieLottie /></div>
          </div>
        </section>

        {/* WHAT SHE DOES: bento */}
        <section className="hx-sec" id="does" aria-labelledby="does-h">
          <div className="hx-wrap">
            <h2 id="does-h" className="hx-h2">One employee, three jobs. <span>All by voice.</span></h2>
            <ul className="hx-bento">
              <li className="hx-card"><div className="hx-art"><PayArt /></div><h3>Pays your bills</h3><p>Data, light, airtime. You approve with your fingerprint.</p></li>
              <li className="hx-card"><div className="hx-art"><BooksArt /></div><h3>Keeps your books</h3><p>Say what you sold or spent. She writes it down.</p></li>
              <li className="hx-card"><div className="hx-art"><ChatArt /></div><h3>Answers customers</h3><p>She replies for you, even while you sleep.</p></li>
            </ul>
          </div>
        </section>

        {/* ASK HER ANYTHING */}
        <section className="hx-sec" aria-labelledby="talk-h">
          <div className="hx-wrap hx-split">
            <div>
              <h2 id="talk-h" className="hx-h2">Ask about your money. <span>She answers out loud.</span></h2>
              <p className="hx-body">No menus, no reading. Ask the way you would ask a person you trust.</p>
            </div>
            <div className="hx-chat" role="group" aria-label="Example conversation with Sophie">
              <p className="hx-me">Where did my money go this week?</p>
              <p className="hx-her">₦18,000 on stock, ₦6,500 on transport, ₦4,000 on data.</p>
              <p className="hx-me">Who still owes me?</p>
              <p className="hx-her">Mama Chioma, ₦7,000. Should I remind her?</p>
              <div className="hx-speaking" aria-hidden="true"><Wave /><small>Sophie is speaking</small></div>
            </div>
          </div>
        </section>

        {/* SAFETY */}
        <section className="hx-sec" id="safety" aria-labelledby="safe-h">
          <div className="hx-wrap">
            <h2 id="safe-h" className="hx-h2 hx-c">She can’t touch your money <span>without your fingerprint.</span></h2>
            <ul className="hx-rules">
              <li><b>You set her limit</b><span>Anything above it, she can’t pay.</span></li>
              <li><b>Silence means no</b><span>If you don’t approve, nothing is paid.</span></li>
              <li><b>Stop her anytime</b><span>One tap cancels everything.</span></li>
            </ul>
          </div>
        </section>

        {/* ACCESSIBILITY */}
        <section className="hx-sec" id="access" aria-labelledby="eyes-h">
          <div className="hx-wrap">
            <div className="hx-dark">
              <BrailleSophie />
              <h2 id="eyes-h" className="hx-h2 hx-c">If it works with your eyes closed, <span>it works for everyone.</span></h2>
              <p className="hx-body hx-c">Designed first with blind and visually impaired people. Every step can be done by voice.</p>
            </div>
          </div>
        </section>

        {/* FINAL CTA */}
        <section className="hx-sec hx-final" aria-labelledby="go-h">
          <div className="hx-wrap hx-center">
            <h2 id="go-h" className="hx-h2">Say hello to Sophie.</h2>
            <div className="hx-ctas">
              <Link href="/judges" className="hx-btn lime lg">Talk to her in your browser</Link>
              <a href={WHATSAPP} className="hx-btn ghost lg" target="_blank" rel="noopener noreferrer">Message her on WhatsApp</a>
            </div>
            <p className="hx-fine">Early version. Payments run on a test network with play money.</p>
          </div>
        </section>
      </main>

      <footer className="hx-foot">
        <div className="hx-wrap hx-foot-in">
          <div><Logo /><p>© 2026 iKan Growth Enterprise</p></div>
          <nav aria-label="Footer">
            <Link href="/judges">Try the demo</Link>
            <Link href="/wallet">Customer app</Link>
            <Link href="/merchant">Seller app</Link>
            <a href={CONTACT}>Contact</a>
          </nav>
        </div>
        <p className="hx-wrap hx-credit">Sophie animation from LottieFiles, used under the Lottie Simple License.</p>
      </footer>
    </div>
  );
}
