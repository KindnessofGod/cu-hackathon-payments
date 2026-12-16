// Brand pieces for the public site, in the look of the Pay Alone pitch film:
// forest green, cream, lime, editorial serif and mono labels. SVG and CSS only.
import type { CSSProperties, ReactNode } from "react";
import { JetBrains_Mono } from "next/font/google";

export const mono = JetBrains_Mono({ subsets: ["latin"], weight: "500", variable: "--font-mono", display: "swap" });

/** Placeholder mark until the real logo file arrives (the shield from the film). */
export function Logo() {
  return (
    <span className="pa-logo">
      <span className="pa-logo-mark" aria-hidden="true" />
      Pay Alone
    </span>
  );
}

export function Label({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <p className={`pa-label ${className}`}>{children}</p>;
}

/** Honest status chip: live, demo, coming. */
export function Status({ k, children }: { k: "live" | "demo" | "soon"; children: ReactNode }) {
  return <span className={`pa-status ${k}`}>{children}</span>;
}

export function Wave({ bars = [6, 12, 20, 10, 16, 24, 14, 8, 18, 12, 6, 14, 20, 10, 5], className = "" }: { bars?: number[]; className?: string }) {
  return (
    <span className={`pa-wave ${className}`} aria-hidden="true">
      {bars.map((h, i) => <i key={i} style={{ "--h": h, "--d": `${(i % 6) * 0.12}s` } as CSSProperties} />)}
    </span>
  );
}

export function Fingerprint({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
      <path d="M14 26c3-8 10-13 18-13s15 5 18 13" />
      <path d="M18 44c-2-4-3-8-3-12 0-9 8-15 17-15s17 6 17 15c0 3 0 6-1 9" />
      <path d="M24 50c-2-5-3-11-3-17 0-6 5-10 11-10s11 4 11 10v4" />
      <path d="M32 31v6c0 6 1 11 4 16" />
      <path d="M26 33c0 7 2 13 5 19" />
      <path d="M38 41c0 4 1 8 2 11" />
    </svg>
  );
}

/** A stylised QR code. Decorative: a fixed pattern, not a real payable code. */
const QR = [
  "1111111010101111111", "1000001001101000001", "1011101011001011101", "1011101000101011101", "1011101010111011101",
  "1000001001001000001", "1111111010101111111", "0000000011010000000", "1101011100110110101", "0110100101011001010",
  "1011011010100110111", "0100100110011001000", "1110111001101101101", "0000000010110100101", "1111111001011011010",
  "1000001011100101001", "1011101000101110111", "1000001010010010100", "1111111011101011011",
];
export function QrArt() {
  return (
    <svg className="pa-qr" viewBox="0 0 19 19" shapeRendering="crispEdges" aria-hidden="true">
      {QR.flatMap((row, y) => row.split("").map((c, x) => (c === "1" ? <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" /> : null)))}
    </svg>
  );
}
