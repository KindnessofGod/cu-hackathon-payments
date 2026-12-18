import Link from "next/link";
import { LEGAL_UPDATED, type LegalDoc } from "@/lib/legalContent";
import styles from "./legal.module.css";

/** Plain, screen-reader-first page: skip link, one h1, real headings, no scripts. */
export default function LegalPage({ page }: { page: LegalDoc }) {
  return (
    <div className={styles.wrap}>
      <a className={styles.skip} href="#main">Skip to content</a>
      <p><Link href="/">Back to Pay Alone</Link></p>
      <main id="main">
        <h1>{page.title}</h1>
        <p className={styles.lead}>{page.intro}</p>
        {page.sections.map((s) => (
          <section key={s.h}>
            <h2>{s.h}</h2>
            {s.b.map((x, i) =>
              Array.isArray(x) ? (
                <ul key={i}>{x.map((li) => <li key={li}>{li}</li>)}</ul>
              ) : (
                <p key={i}>{x}</p>
              ),
            )}
            {s.table && (
              <table>
                <thead><tr>{s.table[0].map((c) => <th key={c} scope="col">{c}</th>)}</tr></thead>
                <tbody>{s.table.slice(1).map((r) => <tr key={r[0]}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody>
              </table>
            )}
          </section>
        ))}
        <p className={styles.date}>Last updated {LEGAL_UPDATED}. Pre-launch version, awaiting review by a Nigerian lawyer.</p>
      </main>
    </div>
  );
}
