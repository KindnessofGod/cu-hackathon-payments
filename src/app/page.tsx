import Link from "next/link";
import { Icon } from "@/components/ui";
import { Reveal } from "@/components/landing/Reveal";
import { SiteNav } from "@/components/site/SiteNav";
import { SiteFooter } from "@/components/site/SiteFooter";
import { WhatsAppIcon } from "@/components/site/WhatsAppIcon";
import { ChatPhone } from "@/components/site/ChatPhone";
import { WHATSAPP } from "@/components/site/links";
import "./site-v9.css";

const TILES: { icon: "shop" | "send" | "phone" | "wave" | "bolt" | "tv" | "bag" | "chart"; title: string; say: string }[] = [
  { icon: "shop", title: "Pay a seller", say: "Pay Mama Chidi 4,500" },
  { icon: "send", title: "Send money", say: "Send 10,000 to Tunde" },
  { icon: "phone", title: "Airtime", say: "₦1,000 airtime for me" },
  { icon: "wave", title: "Data", say: "2GB for my mum" },
  { icon: "bolt", title: "Electricity", say: "Pay my light bill" },
  { icon: "tv", title: "TV", say: "Renew my TV subscription" },
  { icon: "bag", title: "Shop online", say: "Pay for my order" },
  { icon: "chart", title: "Your money, explained", say: "What did I spend this week?" },
];

export default function Home() {
  return (
    <div className="v9">
      <a className="v9-skip" href="#main">Skip to content</a>
      <SiteNav active="home" />
      <main id="main">
        <section className="v9-hero">
          <div className="v9-wrap v9-hero-grid">
            <div className="v9-hero-text">
              <h1 className="v9-h1">Just say it.<br /><em>Pay alone.</em></h1>
              <p className="v9-lead">Pay sellers, send money, buy airtime and data, and pay bills by voice or text, in our app or on WhatsApp. You approve with your fingerprint.</p>
              <div className="v9-actions">
                <a className="v9-btn v9-btn-primary" href={WHATSAPP} target="_blank" rel="noopener"><WhatsAppIcon /> Start on WhatsApp</a>
                <a className="v9-link" href="#how">See how it works</a>
              </div>
              <p className="v9-muted v9-small">Works in a minute. Nothing new to learn.</p>
            </div>
            <div className="v9-hero-phone"><ChatPhone /></div>
          </div>
        </section>

        <section className="v9-dark v9-sec" id="how">
          <div className="v9-wrap">
            <Reveal>
              <p className="v9-kicker">How it feels</p>
              <h2 className="v9-h2">The seller asks. Your phone speaks. <em>One touch,</em> paid.</h2>
            </Reveal>
            <Reveal delay={80}>
              <ol className="v9-steps">
                <li><span className="v9-num" aria-hidden="true">1</span><h3>The seller sends a request</h3><p>No account numbers to copy and no “show me the alert”. The seller taps once.</p></li>
                <li><span className="v9-num" aria-hidden="true">2</span><h3>Your phone tells you</h3><p>“Mama Chidi&apos;s shop is asking for ₦4,500.” Spoken aloud, so you never need to read.</p></li>
                <li><span className="v9-num" aria-hidden="true">3</span><h3>You touch to pay</h3><p>Your fingerprint approves it. The seller sees paid in seconds.</p></li>
              </ol>
              <p className="v9-steps-note">Prefer to scan? Scan the seller&apos;s code and say yes.</p>
            </Reveal>
          </div>
        </section>

        <section className="v9-sec" id="do">
          <div className="v9-wrap">
            <Reveal>
              <p className="v9-kicker">What you can do</p>
              <h2 className="v9-h2">Everything you pay for, in <em>one conversation.</em></h2>
            </Reveal>
            <Reveal delay={80}>
              <ul className="v9-tiles">
                {TILES.map((t) => (
                  <li key={t.title} className="v9-tile">
                    <span className="v9-ico"><Icon name={t.icon} size={22} /></span>
                    <h3>{t.title}</h3>
                    <p>“{t.say}”</p>
                  </li>
                ))}
              </ul>
              <p className="v9-center v9-muted">Talk in English, Yoruba, Hausa, French and more. Or just type.</p>
            </Reveal>
          </div>
        </section>

        <section className="v9-sec v9-sec-paper" id="safety">
          <div className="v9-wrap">
            <Reveal>
              <p className="v9-kicker">Safety</p>
              <h2 className="v9-h2">The AI never moves <em>your money.</em></h2>
              <p className="v9-sub">It listens and explains. Only you can approve a payment.</p>
            </Reveal>
            <Reveal delay={80}>
              <div className="v9-cards">
                <article className="v9-card"><h3>Only you approve</h3><p>Your fingerprint or your PIN, checked on our server. Each approval works once, for one amount.</p></article>
                <article className="v9-card"><h3>Limits you set</h3><p>Choose a weekly limit once. Anything above it is refused.</p></article>
                <article className="v9-card"><h3>Never say your PIN</h3><p>If a PIN is spoken, it is blocked and deleted before any AI hears it. A scam check warns you about pressure, fake prizes and people pretending to be your bank.</p></article>
              </div>
            </Reveal>
          </div>
        </section>

        <section className="v9-sec" id="community">
          <div className="v9-wrap v9-two">
            <Reveal>
              <p className="v9-kicker">Who we built it for first</p>
              <h2 className="v9-h2">Built first with blind people. <em>Made for everyone.</em></h2>
              <p className="v9-body">We started with people who are blind, elderly or can&apos;t read, because banking apps leave them out. Every step speaks, nothing needs reading, and nobody has to hold your phone for you. If it works for them, it&apos;s the easiest way for anyone to pay.</p>
              <p className="v9-body">We are shaping it with blind users and associations in Lagos.</p>
            </Reveal>
            <Reveal delay={100}>
              <div className="v9-figs">
                <figure><strong>2.2 billion</strong><figcaption>people live with a vision impairment</figcaption></figure>
                <figure><strong>739 million</strong><figcaption>adults lack basic literacy</figcaption></figure>
                <p className="v9-src">Sources: World Health Organization, World report on vision; UNESCO, 2024.</p>
              </div>
            </Reveal>
          </div>
        </section>

        <section className="v9-wrap v9-final-wrap">
          <Reveal>
            <div className="v9-final">
              <h2 className="v9-h2">Try it in <em>one minute.</em></h2>
              <p className="v9-body">Say hi to Sophie on WhatsApp. She&apos;ll show you the rest.</p>
              <div className="v9-actions v9-actions-c">
                <a className="v9-btn v9-btn-primary" href={WHATSAPP} target="_blank" rel="noopener"><WhatsAppIcon /> Start on WhatsApp</a>
                <Link className="v9-btn v9-btn-ghost" href="/partners">Partner with us</Link>
              </div>
            </div>
          </Reveal>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
