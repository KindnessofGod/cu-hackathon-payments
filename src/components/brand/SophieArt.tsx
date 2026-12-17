/* Sophie as a human-shaped figure (animated: breathes, blinks, waves) and the
   three "What she does" illustrations. Pure SVG, no images. Decorative. */

export function SophieFigure() {
  return (
    <div className="sf" aria-hidden="true">
      <svg viewBox="0 0 360 440" role="presentation" focusable="false">
        <g className="sf-breathe">
          {/* waving arm (behind torso edge) */}
          <g className="sf-wave">
            <line x1="276" y1="392" x2="304" y2="296" stroke="#0f2a20" strokeWidth="38" strokeLinecap="round" />
            <circle cx="306" cy="272" r="21" fill="#8a5a3c" />
          </g>
          {/* hair behind head */}
          <ellipse cx="180" cy="196" rx="76" ry="84" fill="#1b1410" />
          {/* torso */}
          <path d="M52 440 C52 366 100 332 180 328 C260 332 308 366 308 440 Z" fill="#0f2a20" />
          <path d="M146 332 L180 372 L214 332 Z" fill="#c9f27a" />
          {/* neck */}
          <rect x="162" y="282" width="36" height="58" rx="14" fill="#774a30" />
          {/* head */}
          <ellipse cx="180" cy="222" rx="58" ry="68" fill="#8a5a3c" />
          {/* fringe */}
          <path d="M120 214 C118 150 160 128 192 130 C232 132 246 172 240 214 C226 178 206 166 180 166 C152 166 130 184 120 214 Z" fill="#1b1410" />
          {/* ears and earrings */}
          <circle cx="122" cy="236" r="4" fill="#c9f27a" />
          <circle cx="238" cy="236" r="4" fill="#c9f27a" />
          {/* face */}
          <g className="sf-eyes">
            <ellipse cx="160" cy="226" rx="5.5" ry="7" fill="#1b1410" />
            <ellipse cx="200" cy="226" rx="5.5" ry="7" fill="#1b1410" />
          </g>
          <path d="M148 210 Q160 203 172 209 M188 209 Q200 203 212 210" stroke="#1b1410" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          <path d="M162 256 Q180 272 198 256" stroke="#5b2f1d" strokeWidth="4.5" strokeLinecap="round" fill="none" />
          {/* lanyard and badge */}
          <path d="M150 332 L180 400 L210 332" stroke="#c9f27a" strokeWidth="5" fill="none" strokeLinejoin="round" />
          <rect x="152" y="392" width="56" height="46" rx="8" fill="#fbfaf5" />
          <circle cx="180" cy="410" r="9" fill="#1a7a50" />
          <rect x="164" y="425" width="32" height="4" rx="2" fill="#0f2a20" opacity=".5" />
        </g>
      </svg>
    </div>
  );
}

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 300 200" className="wd-art" role="presentation" focusable="false" aria-hidden="true">
      {children}
    </svg>
  );
}

/* 1. Pays your bills: a phone with a green tick, airtime and light bulb chips */
export function PayArt() {
  return (
    <Frame>
      <rect x="104" y="14" width="92" height="172" rx="16" fill="#0f2a20" />
      <rect x="112" y="30" width="76" height="140" rx="8" fill="#fbfaf5" />
      <circle cx="150" cy="84" r="24" fill="#1a7a50" className="wd-pop" />
      <path d="M139 84 l8 8 l15 -16" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="124" y="124" width="52" height="8" rx="4" fill="#c9f27a" />
      <rect x="132" y="140" width="36" height="6" rx="3" fill="#0f2a20" opacity=".18" />
      <g className="wd-float">
        <rect x="30" y="52" width="58" height="36" rx="18" fill="#c9f27a" />
        <text x="59" y="76" textAnchor="middle" fontSize="16" fontWeight="700" fill="#0f2a20">Data</text>
      </g>
      <g className="wd-float b">
        <rect x="212" y="104" width="62" height="36" rx="18" fill="#0f2a20" />
        <text x="243" y="128" textAnchor="middle" fontSize="16" fontWeight="700" fill="#c9f27a">Light</text>
      </g>
    </Frame>
  );
}

/* 2. Keeps the books: a ledger with rows and a small bar chart */
export function BooksArt() {
  return (
    <Frame>
      <rect x="48" y="22" width="204" height="160" rx="14" fill="#fbfaf5" stroke="#0f2a20" strokeWidth="3" />
      <rect x="48" y="22" width="204" height="30" rx="14" fill="#0f2a20" />
      <rect x="48" y="40" width="204" height="12" fill="#0f2a20" />
      {[72, 94, 116].map((y, i) => (
        <g key={y}>
          <rect x="64" y={y} width={[78, 62, 90][i]} height="8" rx="4" fill="#0f2a20" opacity=".25" />
          <rect x="196" y={y} width="40" height="8" rx="4" fill="#1a7a50" />
        </g>
      ))}
      <g className="wd-bars">
        <rect x="70" y="164" width="14" height="10" rx="3" fill="#c9f27a" />
        <rect x="92" y="156" width="14" height="18" rx="3" fill="#c9f27a" />
        <rect x="114" y="146" width="14" height="28" rx="3" fill="#1a7a50" />
      </g>
      <circle cx="226" cy="156" r="16" fill="#c9f27a" />
      <path d="M218 156 l6 6 l11 -12" stroke="#0f2a20" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </Frame>
  );
}

/* 3. Talks to your customers: two chat bubbles */
export function ChatArt() {
  return (
    <Frame>
      <g className="wd-float">
        <path d="M40 30 h120 a16 16 0 0 1 16 16 v28 a16 16 0 0 1 -16 16 h-84 l-22 18 v-18 h-14 a16 16 0 0 1 -16 -16 v-28 a16 16 0 0 1 16 -16 z" fill="#e3ecdc" stroke="#0f2a20" strokeWidth="3" />
        <circle cx="76" cy="60" r="5" fill="#0f2a20" /><circle cx="100" cy="60" r="5" fill="#0f2a20" /><circle cx="124" cy="60" r="5" fill="#0f2a20" />
      </g>
      <g className="wd-float b">
        <path d="M260 96 h-120 a16 16 0 0 0 -16 16 v28 a16 16 0 0 0 16 16 h84 l22 18 v-18 h14 a16 16 0 0 0 16 -16 v-28 a16 16 0 0 0 -16 -16 z" fill="#0f2a20" />
        <circle cx="156" cy="126" r="12" fill="#1a7a50" />
        <rect x="178" y="118" width="64" height="8" rx="4" fill="#c9f27a" />
        <rect x="178" y="134" width="44" height="8" rx="4" fill="#c9f27a" opacity=".55" />
      </g>
    </Frame>
  );
}
