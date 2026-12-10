import Link from "next/link";
import { EMAIL, WHATSAPP } from "./links";

export function SiteFooter() {
  return (
    <footer className="v9-footer">
      <div className="v9-wrap">
        <div className="v9-footer-row">
          <span>© 2026 Pay Alone</span>
          <nav aria-label="Footer">
            <Link href="/partners">Partners</Link>
            <a href={EMAIL}>Contact</a>
            <a href={WHATSAPP} target="_blank" rel="noopener">Start on WhatsApp</a>
          </nav>
        </div>
        <p className="v9-footer-note">The AI never approves, pays or confirms money. Only you do.</p>
      </div>
    </footer>
  );
}
