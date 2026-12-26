import Link from "next/link";
import styles from "./legal.module.css";

/** Site-wide footer: legal links, "not a bank" disclaimer, AI and demo disclosure. */
export default function LegalFooter() {
  return (
    <footer className={styles.foot} aria-label="Legal">
      <nav aria-label="Legal links">
        <Link href="/privacy">Privacy</Link>
        <Link href="/terms">Terms</Link>
        <Link href="/electronic-signature">Electronic signature</Link>
        <Link href="/refunds">Refunds and disputes</Link>
        <Link href="/cookies">Cookies</Link>
        <Link href="/accessibility">Accessibility</Link>
        <Link href="/delete-my-data">Delete my data</Link>
        <Link href="/contact">Contact</Link>
      </nav>
      <p>
        Pay Alone is not a bank and does not hold your money. Real payments will be processed by licensed partners once live. Sophie and other voices
        are AI. Run by IKAN LABS TECHNOLOGIES LIMITED (RC 10089712), Lagos, Nigeria.
      </p>
    </footer>
  );
}
