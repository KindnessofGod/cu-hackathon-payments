import Link from "next/link";
import { Icon } from "@/components/ui";
import { WhatsAppIcon } from "./WhatsAppIcon";
import { WHATSAPP } from "./links";

export function SiteNav({ active }: { active?: "home" | "partners" }) {
  return (
    <header className="v9-nav">
      <div className="v9-wrap v9-nav-in">
        <Link href="/" className="v9-brand">
          <span className="brand-mark" aria-hidden="true"><Icon name="shield" size={20} /></span>
          Pay Alone
        </Link>
        <nav className="v9-links" aria-label="Main">
          <Link href="/#how">How it works</Link>
          <Link href="/#do">What you can do</Link>
          <Link href="/#safety">Safety</Link>
          <Link href="/partners" aria-current={active === "partners" ? "page" : undefined}>Partners</Link>
        </nav>
        <a className="v9-btn v9-btn-primary v9-btn-sm" href={WHATSAPP} target="_blank" rel="noopener">
          <WhatsAppIcon size={18} /> Start on WhatsApp
        </a>
      </div>
    </header>
  );
}
