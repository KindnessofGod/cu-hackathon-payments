"use client";
import { useEffect, useRef, useState } from "react";
import { Fingerprint } from "./Brand";

/* A day with Sophie, shown instead of told: a phone plays each moment out
   (voice note in, Sophie's reply, the result) while the clock on the side
   moves through the day. Illustrative scenario, not live data. */

type Msg = { who: "you" | "her" | "cust"; text: string; voice?: boolean };
type Moment = {
  time: string; job: string; sky: "morning" | "day" | "night" | "dawn";
  caption: string; msgs: Msg[]; result: React.ReactNode; approve?: boolean;
};

const MOMENTS: Moment[] = [
  {
    time: "8:00 AM", job: "Cashier", sky: "morning", caption: "You speak. She pays, after your fingerprint.",
    msgs: [
      { who: "you", text: "Buy ₦2,000 MTN data.", voice: true },
      { who: "her", text: "₦2,000 MTN data for your line. Touch to approve." },
    ],
    approve: true,
    result: <><b>₦2,000</b> data bought</>,
  },
  {
    time: "2:00 PM", job: "Bookkeeper", sky: "day", caption: "You talk. She keeps the books.",
    msgs: [
      { who: "you", text: "I sold 3 bags of rice, ₦45,000.", voice: true },
      { who: "her", text: "Written down. Today’s sales: ₦45,000." },
    ],
    result: <span className="ds-ledger"><span>Rice × 3</span><b>₦45,000</b></span>,
  },
  {
    time: "11:00 PM", job: "Salesperson", sky: "night", caption: "You’re asleep. Sophie answers.",
    msgs: [
      { who: "cust", text: "Is the ankara still available?" },
      { who: "her", text: "Yes! ₦12,000. I’ll send how to pay." },
    ],
    result: <><b>₦12,000</b> received</>,
  },
  {
    time: "7:00 AM", job: "Report", sky: "dawn", caption: "You wake up. She tells you how it went.",
    msgs: [
      { who: "you", text: "How much did I make yesterday?", voice: true },
      { who: "her", text: "₦62,500 profit. Your best day this week." },
    ],
    result: <span className="ds-bars" aria-hidden="true"><i style={{ height: "38%" }} /><i style={{ height: "55%" }} /><i style={{ height: "46%" }} /><i style={{ height: "100%" }} /><em><b>₦62,500</b> profit</em></span>,
  },
];

const STEP_MS = 5200;

export function DayScene() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [still, setStill] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setStill(mq.matches);
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (still || paused || !inView) return;
    const t = setTimeout(() => setI((n) => (n + 1) % MOMENTS.length), STEP_MS);
    return () => clearTimeout(t);
  }, [i, still, paused, inView]);

  const m = MOMENTS[i];
  return (
    <div className={`ds ds-${m.sky}${still ? " still" : ""}`} ref={ref}
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <ol className="ds-clock" aria-label="Moments in the day">
        {MOMENTS.map((x, n) => (
          <li key={x.time}>
            <button type="button" className={n === i ? "on" : ""} aria-pressed={n === i}
              onClick={() => { setI(n); setPaused(true); }}>
              <span className="ds-time">{x.time}</span>
              <span className="ds-job">{x.job}</span>
              {n === i && !still && !paused && <span className="ds-prog" key={i} />}
            </button>
          </li>
        ))}
      </ol>

      <div className="ds-stage">
        <div className="ds-sky" aria-hidden="true"><span className="ds-sun" /><span className="ds-moon" /></div>
        <div className="ds-phone" role="group" aria-label={`${m.time}, ${m.job}. ${m.caption}`}>
          <div className="ds-head">
            <span className="ds-ava" aria-hidden="true" />
            <span><b>Sophie</b><small>{m.sky === "night" ? "answering for you" : "online"}</small></span>
            <span className="ds-clocktxt">{m.time}</span>
          </div>
          <div className="ds-chat" key={i}>
            {m.msgs.map((x, n) => (
              <div key={n} className={`ds-msg ${x.who}`} style={{ ["--d" as string]: `${0.25 + n * 1.25}s` }}>
                {x.who === "cust" && <small>Customer</small>}
                {x.voice ? (
                  <span className="ds-voice"><span className="ds-play" aria-hidden="true" />
                    <span className="ds-wave" aria-hidden="true">{[5,9,14,7,12,16,10,6,13,8,11,5,9,14,7].map((h, k) => <i key={k} style={{ ["--h" as string]: h, ["--k" as string]: k }} />)}</span>
                    <span className="ds-said">“{x.text}”</span></span>
                ) : <span>{x.text}</span>}
              </div>
            ))}
            {m.approve && (
              <div className="ds-approve" style={{ ["--d" as string]: "2.6s" }}>
                <Fingerprint className="ds-fp" /><span>Approved</span>
              </div>
            )}
            <div className="ds-result" style={{ ["--d" as string]: m.approve ? "3.5s" : "2.8s" }}>
              <span className="pa-tick" aria-hidden="true">✓</span>{m.result}
            </div>
          </div>
        </div>
        <p className="ds-cap" key={`c${i}`}>{m.caption}</p>
      </div>
    </div>
  );
}
