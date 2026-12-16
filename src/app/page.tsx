import Image from "next/image";
import Link from "next/link";
import { Fingerprint, Label, Logo, QrArt, Status, Wave, mono } from "@/components/brand/Brand";
import "./brand.css";

const WHATSAPP = "https://wa.me/2349161250204?text=Hi%20Pay%20Alone";
const CONTACT = "mailto:kindness@ikangrowthenterprise.com.ng";

export default function Home() {
  return (
    <div className={`pa ${mono.variable}`}>
      <a className="pa-skip" href="#main">Skip to content</a>
      <p className="pa-judges">No Excuses judge? <Link href="/judges">Try Pay Alone in 30 seconds →</Link></p>

      <main id="main">
        {/* 1. HERO: real footage, like the film's opening */}
        <section className="pa-hero" aria-labelledby="h">
          <Image src="/brand/pay.webp" alt="A trader in Nigeria holds his phone as ₦20,000 arrives, with the Pay Alone voice agent on a tablet beside him." fill priority sizes="100vw" className="pa-hero-img" />
          <div className="pa-hero-shade" aria-hidden="true" />
          <header className="pa-nav">
            <Logo />
            <nav aria-label="Main">
              <a href="#banks">How it works</a>
              <a href="#say">What it does</a>
              <a href="#safety">Safety</a>
            </nav>
            <Link href="/judges" className="pa-btn lime sm">Try it</Link>
          </header>
          <span className="pa-pill pa-hero-pill" aria-hidden="true">✓ The seller&apos;s phone: ₦20,000 received</span>
          <div className="pa-hero-copy">
            <Label className="lime">Voice AI finance agent · filmed for real</Label>
            <h1 id="h">Your finance team,<br /><em>in your phone.</em></h1>
            <p className="pa-lead">Just talk. It pays, keeps your books and closes the sale.</p>
            <div className="pa-cta">
              <Link href="/judges" className="pa-btn lime">Talk to it now</Link>
              <a href={WHATSAPP} className="pa-btn line" target="_blank" rel="noopener noreferrer">Chat on WhatsApp</a>
            </div>
          </div>
        </section>

        {/* 2. ALL YOUR BANKS, ONE VOICE */}
        <section className="pa-banks" id="banks" aria-labelledby="banks-h">
          <Label className="green">How it works</Label>
          <div className="pa-orbit" aria-hidden="true">
            <span className="pa-say">“Buy ₦1,000 MTN airtime.”</span>
            <span className="pa-card c1"><small>Your bank</small><b>•••• 4821</b></span>
            <span className="pa-card c2"><small>Salary bank</small><b>•••• 0917</b></span>
            <span className="pa-card c3"><small>Savings</small><b>•••• 3305</b></span>
            <span className="pa-card c4"><small>Wallet</small><b>•••• 7742</b></span>
            <span className="pa-orb"><Wave className="orb" bars={[8, 16, 26, 14, 22, 10]} /></span>
          </div>
          <h2 id="banks-h" className="pa-h2">All your banks.<br /><em>One voice.</em></h2>
          <p className="pa-sub">Not a new bank. One agent on top of the money you already have.</p>
          <ol className="pa-steps">
            <li><span>1</span>Speak once</li>
            <li><span>2</span>Approve once</li>
            <li><span>3</span>Done</li>
          </ol>
          <p className="pa-fine">No copying account numbers. No menus. No switching apps. <Status k="soon">Linking your own banks: coming</Status></p>
        </section>

        {/* 3. JUST SAY IT: everything it does */}
        <section className="pa-say-sec" id="say" aria-labelledby="say-h">
          <h2 id="say-h" className="pa-h2">Just say it.</h2>
          <div className="pa-jobs">
            <article className="pa-job">
              <Label className="lime">01 · Pays and buys</Label>
              <p className="pa-bub">“Buy ₦2,000 MTN data.”</p>
              <p className="pa-bub">“Pay my DSTV.”</p>
              <p className="pa-bub">“Pay my light bill, ₦5,000.”</p>
              <p className="pa-result"><span className="pa-tick">✓</span><b>₦2,000</b> data · paid</p>
              <Status k="demo">Airtime, data and TV in the demo</Status>
            </article>
            <article className="pa-job">
              <Label className="lime">02 · Keeps your books</Label>
              <p className="pa-bub">“Sold 3 bags of rice, ₦45,000.”</p>
              <p className="pa-bub">“How did I do this week?”</p>
              <div className="pa-chart" aria-hidden="true">
                {[30, 46, 38, 60, 52, 74, 88].map((h, i) => <i key={i} style={{ height: `${h}%` }} />)}
              </div>
              <p className="pa-result">Real profit <b>₦62,500</b></p>
              <Status k="soon">AI accountant: coming</Status>
            </article>
            <article className="pa-job">
              <Label className="lime">03 · Sells for you</Label>
              <p className="pa-bub them">Customer: “Is the ankara still available?”</p>
              <p className="pa-bub agent">“Yes, ₦12,000. Here’s your payment link.”</p>
              <p className="pa-result"><span className="pa-tick">✓</span><b>₦12,000</b> received · logged</p>
              <Status k="soon">Sales agent: coming</Status>
            </article>
          </div>
          <p className="pa-sub center">Money out. Money tracked. Money in. <em>One agent.</em></p>
        </section>

        {/* 4. SELLER REQUESTS, YOU APPROVE */}
        <section className="pa-req" aria-labelledby="req-h">
          <div className="pa-req-art" aria-hidden="true">
            <div className="pa-qr-card"><QrArt /><small>Your pay code</small></div>
            <span className="pa-arrow">→</span>
            <div className="pa-phone">
              <Label className="green">Pay Alone · speaking</Label>
              <Wave className="dark" />
              <p>“Mama Chris is asking for <b>₦20,000</b>. Should I pay?”</p>
              <span className="pa-fp"><Fingerprint /></span>
              <small>Touch to approve</small>
            </div>
          </div>
          <div className="pa-req-copy">
            <Label className="green">Paying a seller</Label>
            <h2 id="req-h" className="pa-h2">They scan.<br /><em>You hear it. You approve.</em></h2>
            <p className="pa-sub">Your phone speaks the request out loud. No account numbers, ever.</p>
            <Status k="demo">Live in the demo · play money</Status>
          </div>
        </section>

        {/* 5. WHERE IT LIVES */}
        <section className="pa-where" aria-labelledby="where-h">
          <h2 id="where-h" className="pa-h2">It lives <em>where you are.</em></h2>
          <div className="pa-surfaces">
            <div className="pa-surface">
              <div className="pa-mock app" aria-hidden="true">
                <span className="pa-orb sm" />
                <p>“₦9,000 DSTV. Approve?”</p>
              </div>
              <h3>The app</h3>
              <Status k="demo">Demo</Status>
            </div>
            <div className="pa-surface">
              <div className="pa-mock wa" aria-hidden="true">
                <p className="top">Pay Alone · Business account</p>
                <span className="vn"><Wave className="dark mini" /></span>
                <span className="out">Approve ₦2,000 data? <b>Enter PIN</b></span>
                <span className="ok">✅ ₦2,000 data paid</span>
              </div>
              <h3>WhatsApp</h3>
              <Status k="live">Live chat with Sophie</Status>
            </div>
            <div className="pa-surface">
              <div className="pa-mock nokia" aria-hidden="true">
                <Image src="/brand/nokia.webp" alt="" fill sizes="(min-width: 56rem) 30vw, 90vw" />
              </div>
              <h3>Any phone, no internet</h3>
              <Status k="soon">Call and PIN: coming</Status>
            </div>
          </div>
          <p className="pa-fine center">Noisy market? Approve silently by touch, with TalkBack or VoiceOver.</p>
        </section>

        {/* 6. BUILT FOR HER: founder story, cinematic */}
        <section className="pa-story" aria-labelledby="story-h">
          <div className="pa-story-img">
            <Image src="/brand/founder.webp" alt="Agbo Kindness, founder of Pay Alone, speaking to camera." fill sizes="(min-width: 56rem) 45vw, 100vw" />
          </div>
          <div className="pa-story-copy">
            <Label className="lime">Built first for blind and visually impaired people</Label>
            <h2 id="story-h" className="pa-h2">Built for her.<br /><em>Works for everyone.</em></h2>
            <blockquote>
              “A blind business owner told me she didn&apos;t just need to pay. She needed someone to keep her accounts and handle her customers. That&apos;s when Pay Alone became a finance team in your phone.”
              <cite>Agbo Kindness, founder</cite>
            </blockquote>
          </div>
        </section>

        {/* 7. SAFETY */}
        <section className="pa-safe" id="safety" aria-labelledby="safe-h">
          <span className="pa-fp-big" aria-hidden="true"><Fingerprint /></span>
          <h2 id="safe-h" className="pa-h2">The AI never moves money <em>on its own.</em></h2>
          <p className="pa-sub">Only you approve: fingerprint or PIN.</p>
          <ul className="pa-rules">
            <li><b>Your limit</b>Set once. Anything above it is refused.</li>
            <li><b>Silence means no</b>Do nothing, and nothing is paid.</li>
            <li><b>One-tap stop</b>Cancel everything at once.</li>
          </ul>
        </section>

        {/* 8. FINALE */}
        <section className="pa-final" aria-labelledby="go-h">
          <Wave className="big" bars={[6, 10, 18, 12, 24, 32, 20, 14, 28, 36, 22, 12, 26, 18, 10, 20, 30, 16, 8, 14, 22, 10, 6]} />
          <h2 id="go-h">Say something.</h2>
          <div className="pa-cta center">
            <Link href="/judges" className="pa-btn dark">Talk to Pay Alone</Link>
            <a href={WHATSAPP} className="pa-btn line dark-line" target="_blank" rel="noopener noreferrer">Chat on WhatsApp</a>
          </div>
          <p className="pa-honest">Early prototype. Payments run on a test network with play money. Items marked “coming” are not built yet.</p>
        </section>
      </main>

      <footer className="pa-foot">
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
