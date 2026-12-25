import Link from "next/link";
import { Label, Wave } from "./Brand";

/** The business demo is the Books app (pretend shop for each visitor). */
export const BOOKS_DEMO_URL = "https://app.payalone.tech/books";

const WHATSAPP = "https://wa.me/2349161250204?text=Hi%20Sophie";

/* One clear choice: which demo to try. WhatsApp sits below as a small extra. */
export function TalkChoice() {
  return (
    <>
      <div className="jg-paths tc">
        <section className="jg-card voice" aria-labelledby="tc-personal">
          <Label className="green">Personal · about 1 minute</Label>
          <h2 id="tc-personal">Talk to Sophie: <em>Personal</em></h2>
          <p className="jg-say">Pay and get paid between two phones.</p>
          <Wave className="dark" />
          <ol className="jg-steps">
            <li>A shop asks you for money</li>
            <li>Sophie reads it out loud</li>
            <li>You say <b>“Pay”</b> or <b>“Refuse”</b></li>
          </ol>
          <Link href="/demo?part=personal" className="pa-btn dark">Try Personal <span aria-hidden="true">→</span></Link>
        </section>

        <section className="jg-card wa" aria-labelledby="tc-business">
          <Label className="lime">Business · about 1 minute</Label>
          <h2 id="tc-business">Talk to Sophie: <em>Business</em></h2>
          <div className="jg-chat" aria-hidden="true">
            <span className="me">I sold 2 bags of rice for 78k</span>
            <span className="her">Written down. Ask me your profit anytime.</span>
          </div>
          <p className="jg-say">Say a sale, hear your profit, see who owes you.</p>
          <a href={BOOKS_DEMO_URL} className="pa-btn lime">Try Business <span aria-hidden="true">→</span></a>
        </section>
      </div>
      <div className="tc-wa">
        <span>Prefer WhatsApp?</span>
        <a href={WHATSAPP} className="tc-wa-btn" target="_blank" rel="noopener noreferrer">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true"><path d="M4 20l1.4-4A8 8 0 1 1 8 18.6z" /></svg>
          Chat with Sophie on WhatsApp <span aria-hidden="true">→</span>
        </a>
      </div>
    </>
  );
}
