import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/ui";
import { Reveal } from "@/components/landing/Reveal";
import { LimitDial } from "@/components/landing/Art";
import "./landing.css";
import "./landing-sections.css";
import "./landing-pos.css";

const WHATSAPP = "https://wa.me/2349161250204?text=Hi%20Pay%20Alone";
const CONTACT = "mailto:kindness@ikangrowthenterprise.com.ng";
const STATUS: { k: string; h: string; items: [string, string][] }[] = [
  {
    k: "real",
    h: "Works today, test network",
    items: [
      ["Payments, limit and refusal", "Interledger test wallet, play money."],
      ["Fingerprint approval", "Passkey tested on one iPad. Other devices untested."],
    ],
  },
  {
    k: "sim",
    h: "Simulated or prototype",
    items: [
      ["One-device judge demo", "Pretend wallet so anyone can try it with no setup."],
      ["Phone-call PIN path", "Separate prototype, not in this website's demo."],
      ["Live voice in English, Pidgin, Yoruba, Hausa, Igbo", "Built, still testing. Wording not yet checked by native speakers."],
    ],
  },
  {
    k: "plan",
    h: "Next · not built yet",
    items: [
      ["Screen-reader testing", "Not yet done with VoiceOver or TalkBack users."],
      ["Books, profit and receipts by voice", "Every payment recorded, costs told out loud, real profit on request."],
      ["Selling to your customers", "Replies, quotes, payment requests and receipts, logged in your books."],
      ["Airtime, data and bills", "The same voice and the same approval. A WhatsApp prototype exists."],
      ["Subscriptions and shopping online", "Pay any merchant, approved only by you."],
      ["More countries and currencies", "Nigeria first. Then the world."],
    ],
  },
];

export default function Home() {
  return (
    <div className="lp">
      <a className="skip" href="#main">Skip to content</a>
      <div className="lp-banner">Judging for No Excuses? <Link href="/judges">Start here: talk to Pay Alone in 30 seconds →</Link></div>
      <header className="lp-nav">
        <div className="lp-nav-in">
          <span className="brand">
            <span className="brand-mark" aria-hidden="true"><Icon name="shield" size={20} /></span>
            Pay Alone
          </span>
          <nav className="links" aria-label="Main">
            <a href="#jobs">What it does</a>
            <a href="#who">Who it is for</a>
            <a href="#safety">Safety</a>
            <a href="#status">What works</a>
          </nav>
          <div className="nav-actions">
            <Link href="/judges" className="button">Try the demo</Link>
          </div>
        </div>
      </header>

      <main id="main" style={{ maxWidth: "none", padding: 0 }}>
        <section className="lp-hero" aria-labelledby="h">
          <div className="lp-wrap hero-center">
            <span className="lp-pill">Voice AI finance agent · test network, play money</span>
            <h1 id="h">
              Just talk. Pay Alone does the rest.
            </h1>
            <p className="lead">
              Pay Alone is a voice AI finance agent: your own finance team that lives in your phone. Just talk to it, and it pays your bills, buys what you need, and keeps track of every naira. If you run a business, it also keeps your books, shows you your real profit, and talks to your customers until the sale is closed. Built first for people who are blind or visually impaired, it works for anyone who&apos;d rather talk than tap.
            </p>
            <div className="lp-cta">
              <Link href="/judges" className="button">Try the demo</Link>
              <a href={WHATSAPP} className="button secondary" target="_blank" rel="noopener noreferrer">Chat on WhatsApp</a>
            </div>
            <p className="lp-caption" style={{ marginTop: "0.9rem" }}>No sign-up, nothing to copy or paste. One tap starts the demo with live voice.</p>
          </div>
          <div className="hero-shots">
            <div className="hero-glow" aria-hidden="true" />
            <div className="phone phone-a">
              <Image src="/screens/customer-app-v6.webp" width={780} height={1538} priority alt="The customer app: money left to spend this week, with Say it aloud and Talk buttons." />
            </div>
            <div className="phone phone-b">
              <Image src="/screens/seller-app-v6.webp" width={780} height={1538} priority alt="The seller app: enter the six-digit pay code and an amount, then request payment." />
            </div>
          </div>
          <p className="lp-caption">Screens from the demo. Play money.</p>
        </section>

        <section className="lp-sec" id="jobs" aria-labelledby="jobs-h">
          <div className="lp-wrap">
            <div className="sec-head">
              <p className="kicker">One agent, three jobs</p>
              <h2 id="jobs-h">It buys. It tracks. <em>It sells.</em></h2>
              <p className="sub">Money goes out, gets tracked, and comes in. Today you juggle a bank app, a notebook and WhatsApp, and you are the glue. Pay Alone does all three in one conversation, so it knows your real profit.</p>
            </div>
            <div className="jobs">
              <Reveal className="job">
                <span className="num">01 · Money out</span>
                <h3>Pays and buys for you.</h3>
                <p>Say what you need. It repeats what it heard, you approve with your fingerprint, and you get a receipt.</p>
                <div className="chat" aria-label="Example">
                  <span className="u">Buy ₦2,000 MTN data.</span>
                  <span className="a">₦2,000 MTN data. Touch the sensor to approve.</span>
                </div>
                <span className="tag live">Try it in the demo</span>
              </Reveal>
              <Reveal delay={100} className="job">
                <span className="num">02 · Money tracked</span>
                <h3>Keeps your books.</h3>
                <p>Every payment is recorded. Tell it a cost out loud, ask what you made, and see your real profit in plain language.</p>
                <div className="chat" aria-label="Example">
                  <span className="u">How much did I make this week?</span>
                  <span className="a">Sales ₦184,000, costs ₦121,500. Real profit ₦62,500.</span>
                </div>
                <span className="tag build">In build · example</span>
              </Reveal>
              <Reveal delay={200} className="job">
                <span className="num">03 · Money in</span>
                <h3>Sells for you.</h3>
                <p>It answers customers at 11 PM, sends the quote and the payment request, confirms the money landed, and logs the sale.</p>
                <div className="chat" aria-label="Example">
                  <span className="u">Customer: Is the ankara still available?</span>
                  <span className="a">Yes, ₦12,000. Here is your payment request.</span>
                </div>
                <span className="tag build">In build · example</span>
              </Reveal>
            </div>
            <p className="loop-line">Money out. Money tracked. <em>Money in.</em> One agent.</p>
          </div>
        </section>

        <section className="lp-sec dark" id="who" aria-labelledby="who-h">
          <div className="lp-wrap">
            <div className="sec-head">
              <p className="kicker">Who it is for</p>
              <h2 id="who-h">Built for her. <em>Works for everyone.</em></h2>
            </div>
            <div className="who">
              <Reveal><h3>Everyday people</h3><p>Talk to it and your bills, purchases and spending are handled.</p><p className="q">Just talk.</p></Reveal>
              <Reveal delay={100}><h3>Small business owners</h3><p>Your cashier, accountant and sales rep in one. Nigeria has over 40 million small businesses, and most never hire an accountant.</p><p className="q">Know your real profit.</p></Reveal>
              <Reveal delay={200}><h3>Blind and visually impaired people</h3><p>Run your money yourself. You never hand your phone or PIN to anyone again. Every key decision came from sitting with blind users.</p><p className="q">Our beachhead and our proof.</p></Reveal>
            </div>
          </div>
        </section>

        <section className="lp-sec" id="why" aria-labelledby="why-h">
          <div className="lp-wrap">
            <div className="sec-head">
              <p className="kicker">Why Pay Alone</p>
              <h2 id="why-h">The only one that does <em>all three.</em></h2>
            </div>
            <table className="cmp">
              <thead><tr><th scope="col">Today</th><th scope="col">What it does</th><th scope="col">What it does not do</th></tr></thead>
              <tbody>
                <tr><td>Bank apps</td><td>Move money</td><td>Do not buy for you, keep your books or sell for you</td></tr>
                <tr><td>Accounting apps</td><td>Record money</td><td>Forms and spreadsheets that few small traders use</td></tr>
                <tr><td>Sales chatbots</td><td>Talk to customers</td><td>Do not know your costs, stock or profit</td></tr>
                <tr className="us"><td>Pay Alone</td><td>Buys, tracks and sells, by voice</td><td>In one conversation, on top of the banks you already use</td></tr>
              </tbody>
            </table>
          </div>
        </section>

        <section className="lp-sec paper" id="story" aria-labelledby="story-h">
          <div className="lp-wrap story">
            <p className="kicker" id="story-h">Why we built it</p>
            <blockquote>I set out to help blind Nigerians pay without depending on anyone. Then a blind business owner told me she did not just need to pay. She needed someone to keep her accounts and handle her customers. That is when Pay Alone became a finance team in your phone.</blockquote>
            <cite>Agbo Kindness, founder</cite>
          </div>
        </section>

        <section className="lp-sec paper safety" id="safety" aria-labelledby="safe-h">
          <div className="lp-wrap">
            <div className="sec-head center">
              <p className="kicker">Safety</p>
              <h2 id="safe-h">The AI never moves <em>your money.</em></h2>
              <p className="sub">The voice reads and listens. Only you can approve a payment, and your wallet enforces your limit.</p>
            </div>
            <div className="bento2">
              <Reveal className="bt limit">
                <p className="lbl">Weekly limit · example</p>
                <LimitDial />
                <p className="big">₦50,000</p>
                <p>You set it once on your own wallet&apos;s page. The wallet, not our server, refuses anything above it.</p>
              </Reveal>
              <Reveal delay={100} className="bt nothing">
                <span className="nothing-ic" aria-hidden="true"><Icon name="clock" size={30} /></span>
                <h3>Doing nothing means no.</h3>
                <p>The whole screen is one button. If you do not approve, nothing is paid.</p>
              </Reveal>
              <Reveal delay={200} className="bt stop">
                <span className="stop-btn" aria-hidden="true"><Icon name="stop" size={30} /></span>
                <h3>Stop everything.</h3>
                <p>One action cancels the permission you gave. On the test wallet this part is still simulated.</p>
              </Reveal>
            </div>
          </div>
        </section>

        <section className="lp-sec status-sec" id="status" aria-labelledby="status-h">
          <div className="lp-wrap">
            <div className="sec-head split-head">
              <div>
                <p className="kicker">Honesty</p>
                <h2 id="status-h">What is real <em>today.</em></h2>
              </div>
              <p className="sub">An early prototype built by one person, starting in Nigeria. Here is what works, and what comes next.</p>
            </div>
            <div className="board3">
              {STATUS.map((col) => (
                <Reveal key={col.h} className={`col ${col.k}`}>
                  <h3><span className="col-dot" aria-hidden="true" />{col.h}</h3>
                  <ul>
                    {col.items.map(([t, n]) => (<li key={t}><b>{t}</b><span>{n}</span></li>))}
                  </ul>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section className="finale" id="contact" aria-labelledby="c">
          <div className="lp-wrap">
            <div className="finale-card">
              <div className="finale-glow" aria-hidden="true" />
              <p className="kicker">Nigeria first. Then the world.</p>
              <h2 id="c">See it for <em>yourself.</em></h2>
              <p>Try the demo in about a minute. One tap gives you a customer, a seller and live voice, with nothing to copy or paste. Or message Pay Alone on WhatsApp.</p>
              <div className="lp-cta">
                <Link href="/judges" className="button lime">Open the demo <Icon name="back" size={20} className="flip" /></Link>
                <a href={WHATSAPP} className="button secondary on-dark" target="_blank" rel="noopener noreferrer">Chat on WhatsApp</a>
              </div>
            </div>
          </div>
          <footer className="lp-footer2">
            <div className="lp-wrap">
              <div className="foot-row">
                <span>© 2026 iKan Growth Enterprise. Pay Alone.</span>
                <nav aria-label="Footer"><Link href="/wallet">Customer app</Link><Link href="/merchant">Seller app</Link><Link href="/demo">Demo</Link><a href={CONTACT}>Contact</a></nav>
              </div>
              <p className="foot-note">Interledger test network, play money. The AI never approves, pays or confirms money.</p>
            </div>
          </footer>
        </section>
      </main>
    </div>
  );
}
