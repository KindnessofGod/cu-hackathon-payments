// Brand pieces for the public site: wordmark, live waveform, phone conversation, small glyphs.
// Pure SVG and CSS, no images and no client JavaScript, so the page stays light on slow networks.
import type { CSSProperties } from "react";

/** Placeholder mark until the real logo file arrives: a waveform in a rounded square. */
export function Wordmark() {
  return (
    <span className="br-word">
      <span className="br-mark" aria-hidden="true">
        <i /><i /><i /><i />
      </span>
      Pay Alone
    </span>
  );
}

const BARS = [3, 6, 10, 7, 13, 18, 11, 22, 15, 26, 19, 12, 24, 30, 21, 14, 27, 18, 9, 16, 23, 12, 7, 15, 10, 5, 8, 4];

/** Decorative voice waveform. Bars breathe with staggered CSS delays. */
export function Wave({ className = "", bars = BARS }: { className?: string; bars?: number[] }) {
  return (
    <div className={`br-wave ${className}`} aria-hidden="true">
      {bars.map((h, i) => (
        <span key={i} style={{ "--h": h, "--d": `${(i % 7) * 0.11}s` } as CSSProperties} />
      ))}
    </div>
  );
}

export function Fingerprint({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true">
      <path d="M14 26c3-8 10-13 18-13s15 5 18 13" />
      <path d="M18 44c-2-4-3-8-3-12 0-9 8-15 17-15s17 6 17 15c0 3 0 6-1 9" />
      <path d="M24 50c-2-5-3-11-3-17 0-6 5-10 11-10s11 4 11 10v4" />
      <path d="M32 31v6c0 6 1 11 4 16" />
      <path d="M26 33c0 7 2 13 5 19" />
      <path d="M38 41c0 4 1 8 2 11" />
    </svg>
  );
}

/** A phone that plays a spoken request turning into a paid receipt. */
export function PhoneTalk() {
  return (
    <figure className="br-phone" aria-label="Example: you say buy two thousand naira MTN data, Pay Alone reads it back, you touch the fingerprint sensor, and a receipt appears.">
      <div className="br-phone-in" aria-hidden="true">
        <div className="br-notch" />
        <p className="br-ph-top"><span className="br-dot-live" />Pay Alone is listening</p>
        <div className="br-step s1 br-you">
          <Wave className="mini" bars={[4, 9, 14, 8, 16, 11, 6, 12, 15, 7, 10, 5]} />
          <span>“Buy ₦2,000 MTN data.”</span>
        </div>
        <div className="br-step s2 br-agent">₦2,000 MTN data for 0803 ••• 412. Approve?</div>
        <div className="br-step s3 br-touch">
          <Fingerprint className="br-fp" />
          <span>Approved by you</span>
        </div>
        <div className="br-step s4 br-receipt">
          <span className="br-tick">✓</span>
          <b>₦2,000</b>
          <span>MTN data · Paid</span>
          <small>Saved to your books</small>
        </div>
      </div>
    </figure>
  );
}

/** Braille cells for P, A, Y. Dots 1-3 run down the left column, 4-6 down the right. */
const BRAILLE: number[][] = [[1, 2, 3, 4], [1], [1, 3, 4, 5, 6]];
export function BraillePay() {
  return (
    <div className="br-braille" role="img" aria-label="The word pay, written in braille">
      {BRAILLE.map((cell, c) => (
        <div className="cell" key={c}>
          {[1, 4, 2, 5, 3, 6].map((d) => (
            <span key={d} className={cell.includes(d) ? "on" : ""} />
          ))}
        </div>
      ))}
    </div>
  );
}
