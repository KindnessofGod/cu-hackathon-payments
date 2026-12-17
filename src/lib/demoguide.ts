// The step-by-step guide on payalone.tech/demo: shop on the left, the customer's Pay Alone on the right.
// Each step points at one side; the apps report what happened and the guide moves on by itself.
export type GuideEvent = "added" | "checkout" | "sending" | "arrived" | "paid" | "not_paid";
export type GuideStep = { side: "seller" | "customer" | null; title: string; say: (code: string) => string; next: string; speak: boolean; show?: string; autoNext?: boolean };

const theCode = (code: string) => (code ? code : "the big number on their card");

// Hands-free: Start demo is the only press the guide needs. Explaining steps move on when the voice finishes;
// action steps move on when the apps report the action. Every button is named exactly as it is labelled.
export const GUIDE: GuideStep[] = [
  {
    side: null,
    title: "Welcome to the shop counter",
    say: () => "On the left is Mama Chidi's shop and its AI cashier. On the right is the customer's Pay Alone. The customer is visually impaired. They only listen, and approve the payment themselves.",
    next: "Show me",
    speak: true,
    autoNext: true,
  },
  {
    side: "seller",
    title: "Fill the basket",
    say: () => "In the shop on the left, press Add for each thing the customer is buying.",
    next: "Next",
    speak: true,
    show: "#items",
  },
  {
    side: "seller",
    title: "Ask for the pay code",
    say: (code) => `To find the customer, the shop owner either scans the customer's QR code or types in their pay code. Here, type it: ${theCode(code)}. Put it in Customer's pay code, then press Send payment request.`,
    next: "Next",
    speak: true,
    show: "#cust", // the element in the shop to scroll into view
  },
  {
    side: "seller",
    title: "Confirm it, as the seller",
    say: () => "The cashier asks to use Pay Alone: press Open Pay Alone Assistant. In the small window that opens, press Send payment request.",
    next: "Next",
    speak: true,
  },
  {
    side: "customer",
    title: "The customer hears it",
    say: () => "The customer's phone moves to the front. Now the customer's own Pay Alone speaks, in its own voice, and reads the request aloud. The customer answers alone: say pay, or say no, or press Approve payment.",
    next: "Next",
    speak: false, // the customer's own Pay Alone voice is speaking now: one voice at a time
  },
  {
    side: null,
    title: "Paid, with no helper",
    say: () => "Paid. The shop's AI asked, Pay Alone spoke, and only the customer approved it, with their own tap. Play money.",
    next: "Done",
    speak: true,
  },
];

// Adding items never moves the guide past the basket: the seller may add several. Touching the pay code box does.
const AFTER: Record<GuideEvent, number> = { added: 1, checkout: 2, sending: 3, arrived: 4, paid: 5, not_paid: -1 };

/** The step to show after an app reports an event: forward only, never back. */
export function guideAfter(current: number, e: GuideEvent): number {
  const to = AFTER[e] ?? -1;
  return to > current ? to : current;
}

/** What the customer's Pay Alone said out loud, word for word (sent by the app with its event). */
export type Heard = { arrived?: string; paid?: string };

/**
 * The words on the guide card for a step, and whether the guide itself says them.
 * Rule: what you hear is what you see. When the customer's Pay Alone is the one speaking (the request, the
 * receipt), the card shows its exact words and the guide stays quiet, so there is one voice and one text.
 */
export function guideText(i: number, code: string, heard: Heard): { text: string; speak: boolean } {
  const s = GUIDE[i];
  if (!s) return { text: "", speak: false };
  if (i === 4) return { text: heard.arrived ?? s.say(code), speak: false };
  if (i === 5 && heard.paid) return { text: heard.paid, speak: false };
  return { text: s.say(code), speak: s.speak };
}
