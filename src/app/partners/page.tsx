import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/ui";
import { Reveal } from "@/components/landing/Reveal";
import { SiteNav } from "@/components/site/SiteNav";
import { SiteFooter } from "@/components/site/SiteFooter";
import { EMAIL } from "@/components/site/links";
import "../site-v9.css";

const PITCH = "Pay Alone is a secure, multilingual AI voice payment layer. Anyone can pay by voice, in our app or on WhatsApp, approved with a fingerprint and protected from fraud. We built it first with people who are blind, elderly or can't read, so it's the simplest way for everyone to pay.";

export const metadata: Metadata = { title: "Partners · Pay Alone", description: PITCH };

const BUILT = [
  "Voice app with natural conversation, and on-device AI that keeps working offline",
  "WhatsApp ordering by voice note or text, with checkout inside the chat",
  "Airtime, data, electricity and TV",
  "Bank transfers and six-digit seller pay codes",
  "Fingerprint and PIN approval checked on the server, with lockout",
  "Spoken-PIN protection and a scam check",
  "Spending limits, an emergency stop and clear receipts",
  "An agent connection, so a shop's AI can ask for payment and the person approves",
];

export default function Partners() {
  return (
    <div className="v9">
      <a className="v9-skip" href="#main">Skip to content</a>
      <SiteNav active="partners" />
      <main id="main">
        <section className="v9-hero v9-hero-p">
          <div className="v9-wrap">
            <div className="v9-narrow">
              <p className="v9-kicker">For partners</p>
              <h1 className="v9-h1 v9-h1-p">The easiest way to pay, <em>for everyone.</em></h1>
              <p className="v9-lead">{PITCH}</p>
              <div className="v9-actions">
                <a className="v9-btn v9-btn-primary" href={EMAIL}>Email Kindness</a>
                <Link className="v9-btn v9-btn-outline" href="/">See the product</Link>
              </div>
            </div>
          </div>
        </section>

        <section className="v9-sec">
          <div className="v9-wrap">
            <Reveal>
              <p className="v9-kicker">The opportunity</p>
              <h2 className="v9-h2">Hundreds of millions of people <em>pay the hard way.</em></h2>
              <div className="v9-figs v9-figs-row">
                <figure><strong>50 million+</strong><figcaption>Nigerians use WhatsApp</figcaption><small>Meta estimate, 2024</small></figure>
                <figure><strong>2.2 billion</strong><figcaption>people live with a vision impairment</figcaption><small>World Health Organization</small></figure>
                <figure><strong>1.4 billion</strong><figcaption>people will be over 60 by 2030</figcaption><small>World Health Organization</small></figure>
              </div>
              <p className="v9-body v9-measure">Banking apps are built for people who read small text and remember menus. Many people can&apos;t, and most would rather not. Pay Alone meets them where they already are: in a conversation. Nigeria is where we start. The need is global.</p>
            </Reveal>
          </div>
        </section>

        <section className="v9-sec v9-sec-paper">
          <div className="v9-wrap">
            <Reveal>
              <p className="v9-kicker">Why now</p>
              <h2 className="v9-h2">Three things changed <em>this year.</em></h2>
              <div className="v9-cards">
                <article className="v9-card"><h3>Voice AI understands us</h3><p>It now hears Nigerian accents and languages well, at a fraction of last year&apos;s cost.</p></article>
                <article className="v9-card"><h3>Payments inside the chat</h3><p>WhatsApp&apos;s in-chat forms let a whole payment happen without leaving the conversation.</p></article>
                <article className="v9-card"><h3>Fingerprints on every phone</h3><p>Passkeys let ordinary phones approve a payment with a touch.</p></article>
              </div>
            </Reveal>
          </div>
        </section>

        <section className="v9-dark v9-sec">
          <div className="v9-wrap">
            <Reveal>
              <p className="v9-kicker">The product</p>
              <h2 className="v9-h2">A payment layer where AI understands and <em>plain rules decide.</em></h2>
              <ul className="v9-checks">
                {BUILT.map((b) => (
                  <li key={b}><span className="v9-tick"><Icon name="check" size={16} /></span>{b}</li>
                ))}
              </ul>
              <p className="v9-steps-note">More than 1,600 automated tests guard every money step.</p>
            </Reveal>
          </div>
        </section>

        <section className="v9-sec">
          <div className="v9-wrap v9-two">
            <Reveal>
              <p className="v9-kicker">How it grows</p>
              <h3 className="v9-h3">Distribution is the moat.</h3>
              <p className="v9-body">An AI video and influencer engine built to reach a billion views a month. Every receipt is shareable, so each payment invites the next person. Sellers get paid in seconds with no fake transfer alerts, so they put up a “Pay Alone here” sign.</p>
            </Reveal>
            <Reveal delay={100}>
              <p className="v9-kicker">How it earns</p>
              <h3 className="v9-h3">Three ways to earn.</h3>
              <ul className="v9-list">
                <li>Small fees on bills and payments</li>
                <li>A voice assistant plan, about ₦1,500 to ₦2,000 a month, for people who want to be talked through everything</li>
                <li>Licensing the voice payment layer to banks and fintechs that need to serve every customer</li>
              </ul>
            </Reveal>
          </div>
        </section>

        <section className="v9-sec v9-sec-paper">
          <div className="v9-wrap">
            <Reveal>
              <p className="v9-kicker">Goals</p>
              <h2 className="v9-h2">Where we&apos;re <em>going.</em></h2>
              <ol className="v9-timeline">
                <li><strong>Now</strong><span>Pilot in Lagos on WhatsApp and in our app</span></li>
                <li><strong>31 December 2026</strong><span>₦100 million in payments</span></li>
                <li><strong>2027</strong><span>Millions of people across Nigeria</span></li>
                <li><strong>Next</strong><span>Africa, then the world</span></li>
              </ol>
            </Reveal>
          </div>
        </section>

        <section className="v9-sec">
          <div className="v9-wrap">
            <Reveal>
              <div className="v9-founder">
                <span className="v9-mono" aria-hidden="true">KA</span>
                <div>
                  <p className="v9-kicker">Founder</p>
                  <h3 className="v9-h3">Kindness Agbo</h3>
                  <p className="v9-body">AI automation engineer and founder, based in Lagos. Kindness builds AI automation systems for businesses and built Pay Alone&apos;s voice, WhatsApp and payment layer himself, working directly with blind users to shape it.</p>
                  <p className="v9-flinks">
                    <a href={EMAIL}>Email</a>
                    <a href="https://www.linkedin.com/in/kindness-agbo-882696241" target="_blank" rel="noopener">LinkedIn</a>
                    <a href="https://x.com/KindnessAgbo" target="_blank" rel="noopener">X</a>
                  </p>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        <section className="v9-sec v9-sec-paper">
          <div className="v9-wrap">
            <Reveal>
              <h2 className="v9-h2">Partner <em>with us.</em></h2>
              <div className="v9-cards">
                <article className="v9-card"><h3>Banks and payment companies</h3><p>Give every customer a way to pay by voice, safely.</p></article>
                <article className="v9-card"><h3>Organisations for blind and elderly people</h3><p>Shape the product with us and bring it to your members.</p></article>
                <article className="v9-card"><h3>Funders and sponsors</h3><p>Help us reach millions of people faster.</p></article>
              </div>
              <div className="v9-center v9-cta-end">
                <a className="v9-btn v9-btn-primary v9-btn-ink" href={EMAIL}>Email Kindness</a>
                <p className="v9-muted v9-small">kindness@payalone.tech</p>
              </div>
            </Reveal>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
