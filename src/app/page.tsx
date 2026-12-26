import Link from "next/link";
import { BrailleSophie, Fingerprint, Logo, Wave, mono } from "@/components/brand/Brand";
import { SophieOrb } from "@/components/brand/SophieOrb";

const I = ({ n, c = "" }: { n: string; c?: string }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img src={`/3d/${n}.png`} alt="" className={`hx-3d ${c}`} width={256} height={256} loading="lazy" decoding="async" />
);
import "./brand.css";
import "./home.css";
import "./home2.css";

const WHATSAPP = "https://wa.me/2349161250204?text=Hi%20Sophie";
const CONTACT = "mailto:kindness@ikangrowthenterprise.com.ng";

type Shift = { time: string; art: string; job: string; say: string; done: string; amount?: string; note?: string; dark?: boolean; tag: string; tagKind: "live" | "pilot" | "soon" };
const DAY: Shift[] = [
  { time: "8:00 AM", art: "cash", job: "Cashier", say: "“Buy ₦2,000 MTN data.”", amount: "₦2,000", done: "bought", tag: "Try it now", tagKind: "live" },
  { time: "2:00 PM", art: "book", job: "Accountant", say: "“I sold 3 bags of rice, ₦45,000.”", done: "Written down", tag: "Pilot", tagKind: "pilot" },
  { time: "11:00 PM", art: "sell", job: "Salesperson", say: "Customer: “Is the ankara still available?”", note: "You’re asleep. Sophie answers.", amount: "₦12,000", done: "received", dark: true, tag: "Coming", tagKind: "soon" },
  { time: "7:00 AM", art: "report", job: "Report", say: "“How much did I make yesterday?”", amount: "₦62,500", done: "profit", tag: "Pilot", tagKind: "pilot" },
];

export default function Home() {
  return (
    <div className={`pa hx hm ${mono.variable}`}>
      <a className="pa-skip" href="#main">Skip to content</a>

      <header className="hx-nav">
        <div className="hx-wrap hx-nav-in">
          <Link href="/" className="hx-logo" aria-label="Pay Alone home"><Logo /></Link>
          <nav aria-label="Main">
            <a href="#day">What she does</a>
            <a href="#abilities">Everything she does</a>
            <a href="#safety">Safety</a>
            <a href="#where">Where to find her</a>
          </nav>
          <div className="hx-nav-cta">
            <Link href="/judges" className="hx-link">Judges</Link>
            <Link href="/judges" className="hx-btn dark">Talk to Sophie</Link>
          </div>
        </div>
      </header>

      <main id="main">
        {/* HERO: one focal point, Sophie */}
        <section className="hx-hero" aria-labelledby="h">
          <div className="hx-heroin">
            <div className="hx-aurora" aria-hidden="true" />
            <div className="hx-wrap hx-center">
              <p className="hx-pill"><span className="hx-dot" aria-hidden="true" />Meet Sophie, your AI employee</p>
              <h1 id="h">Talk. Sophie handles <em>the money work.</em></h1>
              <p className="hx-lead">She pays your bills, does your accounting and answers your customers. By voice, in your language.</p>
              <div className="hx-ctas">
                <Link href="/judges" className="hx-btn lime lg">Talk to Sophie</Link>
                <a href={WHATSAPP} className="hx-btn glass lg" target="_blank" rel="noopener noreferrer">Chat on WhatsApp</a>
              </div>
            </div>
            <div className="hx-orbit">
              <SophieOrb />
              <I n="mobile_phone" c="f1" />
              <I n="ledger" c="f2" />
              <I n="speech_balloon" c="f3" />
              <I n="coin" c="f4" />
              <I n="sparkles" c="f5" />
            </div>
            <p className="hx-fine"><Fingerprint className="hx-fp" /> Nothing moves without your fingerprint.</p>
          </div>
        </section>

        {/* 2. A DAY WITH SOPHIE */}
        <section className="hm-day" id="day" aria-labelledby="day-h">
          <p className="pa-label green center">A day with Sophie</p>
          <h2 id="day-h" className="hm-h2 center">She works <em>while you live.</em></h2>
          <ol className="hm-shifts">
            {DAY.map((s) => (
              <li key={s.time} className={`hm-shift${s.dark ? " dark" : ""}`}>
                <span className="hm-pin" aria-hidden="true" />
                <div className="hm-when"><span className="pa-label">{s.time}</span><span className="hm-job">{s.job}</span></div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className="hm-art" src={`/3d/day-${s.art}.webp`} alt="" width={640} height={640} loading="lazy" decoding="async" />
                <p className="hm-say">{s.say}</p>
                {s.note && <p className="hm-note">{s.note}</p>}
                <p className="hm-res">
                  <span className="pa-tick" aria-hidden="true">✓</span>
                  {s.amount && <b>{s.amount}</b>} {s.done}
                </p>
              </li>
            ))}
          </ol>
        </section>

        {/* 2b. WHAT SOPHIE CAN DO: product visuals, not icons */}
        <section className="hm-abil" id="abilities" aria-labelledby="abil-h">
          <h2 id="abil-h" className="hm-h2 center">Forward a receipt. <em>It’s on your website.</em></h2>

          <div className="ab-story" role="img" aria-label="Example: a bank receipt is forwarded to Sophie on WhatsApp, Sophie confirms it, and the entry appears in the accounting on the website.">
            <div className="ab-phone" aria-hidden="true">
              <div className="ab-phone-top"><span className="ab-av">S</span>Sophie</div>
              <div className="ab-msg me ab-slip"><b>Bank transfer</b><span>₦45,000</span><i /><i /></div>
              <div className="ab-msg her">Got it. Written down ✓</div>
            </div>
            <span className="ab-arrow" aria-hidden="true">→</span>
            <div className="ab-browser" aria-hidden="true">
              <div className="ab-bar"><span /><span /><span /><em>payalone.tech</em></div>
              <div className="ab-row new"><b>Rice, 3 bags</b><span>Receipt</span><b>₦45,000</b></div>
              <div className="ab-row"><b>Transport</b><span>Voice note</span><b>₦6,500</b></div>
              <div className="ab-row"><b>Data</b><span>Text</span><b>₦4,000</b></div>
            </div>
          </div>

          <ul className="ab-grid">
            <li className="ab-card">
              <div className="ab-vis ab-receipt" aria-hidden="true"><b>Mama Chidi Stores</b><span>Receipt 0042</span><i /><i /><strong>₦12,000</strong><em>Sent ✓</em></div>
              <h3>Issues receipts</h3><p>Say the name. Receipt sent.</p><span className="hm-tag pilot">Pilot</span>
            </li>
            <li className="ab-card">
              <div className="ab-vis ab-voice" aria-hidden="true"><span className="ab-play">▶</span>{[8,18,12,26,16,30,10,22,14,28,12,18,8].map((h,i)=><i key={i} style={{height:h}} />)}</div>
              <h3>Voice notes</h3><p>You talk. She talks back.</p><span className="hm-tag pilot">Pilot</span>
            </li>
            <li className="ab-card">
              <div className="ab-vis ab-lang" aria-hidden="true"><span>Hello</span><span>Bawo ni</span><span>Sannu</span></div>
              <h3>Your language</h3><p>English, Yoruba, Hausa.</p><span className="hm-tag pilot">Pilot</span>
            </li>
            <li className="ab-card">
              <div className="ab-vis ab-chat" aria-hidden="true"><span className="c">Is it still available?</span><span className="s">Yes. ₦12,000. Want it?</span></div>
              <h3>Closes deals</h3><p>Answers leads at midnight.</p><span className="hm-tag soon">Coming</span>
            </li>
            <li className="ab-card">
              <div className="ab-vis ab-bars" aria-hidden="true">{[34,52,40,66,58,84].map((h,i)=><i key={i} style={{height:h}} />)}</div>
              <h3>Business insight</h3><p>Ask: how did I do?</p><span className="hm-tag pilot">Pilot</span>
            </li>
            <li className="ab-card">
              <div className="ab-vis ab-doc" aria-hidden="true"><b>Accounts pack</b><i /><i /><i /><em>✓ Lender-ready</em></div>
              <h3>Lender-ready</h3><p>Accounts a bank can read.</p><span className="hm-tag soon">Coming</span>
            </li>
            <li className="ab-card wide">
              <div className="ab-vis ab-one" aria-hidden="true"><span>WhatsApp</span><span>Website</span><span className="dim">App</span></div>
              <h3>One account</h3><p>Everywhere you are. One you.</p><span className="hm-tag pilot">Pilot</span>
            </li>
          </ul>
          <p className="hm-honest">Examples use made-up numbers. Pilot: works today for early testers. Coming: not live yet.</p>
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
              <span className="hm-desc">Talk to her out loud. About a minute, play money.</span>
              <i className="hm-cta">Start talking <span aria-hidden="true">→</span></i>
            </Link>
            <a href={WHATSAPP} className="hm-tile wa" target="_blank" rel="noopener noreferrer">
              <span className="hm-wa" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"><path d="M4 20l1.4-4A8 8 0 1 1 8 18.6z" /></svg>
              </span>
              <b>On WhatsApp</b>
              <span className="hm-desc">Send her a message. She replies in text or a voice note.</span>
              <i className="hm-cta wa">Open WhatsApp <span aria-hidden="true">→</span></i>
            </a>
          </div>
          <p className="hm-honest">Early version. Payments run on a test network with play money.</p>
        </section>
      </main>

      <footer className="hx-foot">
        <div className="hx-wrap hx-foot-in">
          <div><Logo /><p>© 2026 IKAN LABS TECHNOLOGIES LIMITED</p></div>
          <nav aria-label="Footer">
            <Link href="/judges">Try the demo</Link>
            <Link href="/wallet">Customer app</Link>
            <Link href="/merchant">Seller app</Link>
            <a href={CONTACT}>Contact</a>
          </nav>
        </div>
      </footer>
    </div>
  );
}
