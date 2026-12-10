import { Icon } from "@/components/ui";

const BARS = [8, 14, 10, 18, 12, 20, 9, 16, 11, 19, 8, 13, 17, 10, 14, 7];

/** Pure HTML/CSS phone with a short chat. Our own styling, not WhatsApp's. */
export function ChatPhone() {
  return (
    <div className="cp" role="img" aria-label="A chat with Sophie. You say '2GB for my mum', Sophie asks you to approve 2,000 naira, you approve with your fingerprint, and the data is live.">
      <div className="cp-screen" aria-hidden="true">
        <div className="cp-head">
          <span className="cp-avatar">S</span>
          <span className="cp-name">Sophie · Pay Alone</span>
          <span className="cp-dot" />
        </div>
        <div className="cp-chat">
          <div className="cp-m cp-me" style={{ animationDelay: "0.4s" }}>
            <div className="cp-voice">
              <span className="cp-play"><Icon name="mic" size={16} /></span>
              <span className="cp-wave">{BARS.map((h, i) => <i key={i} style={{ height: h }} />)}</span>
              <span className="cp-time">0:04</span>
            </div>
            <div className="cp-cap">“2GB for my mum”</div>
          </div>
          <div className="cp-m cp-them" style={{ animationDelay: "1.3s" }}>
            <p>2GB data for Mum, 0803 ••• 4471. That&apos;s ₦2,000.</p>
            <div className="cp-approve">Approve</div>
          </div>
          <div className="cp-m cp-sys" style={{ animationDelay: "2.2s" }}>You approved with your fingerprint</div>
          <div className="cp-m cp-them" style={{ animationDelay: "3.1s" }}>
            <p><Icon name="check" size={14} className="cp-ck" /> Done. 2GB is live on Mum&apos;s line.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
